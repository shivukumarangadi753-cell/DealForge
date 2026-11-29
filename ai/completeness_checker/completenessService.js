/**
 * DEALFORGE AI - Requirement Completeness Checker ("Proposal Intelligence")
 *
 * Evaluates proposal structure, scope, deliverables, pricing, milestones,
 * terms, and legal clauses across 15 critical commercial & legal categories.
 *
 * Detects:
 * - Missing requirements
 * - Ambiguous clauses & scope leakages
 * - Cross-section contradictions
 * - Business & operational risk levels (HIGH / MEDIUM / LOW)
 * - Actionable improvement recommendations with automated patches
 *
 * Calculation Formula:
 * (Weighted points earned / Total applicable weighted points) * 100
 *
 * Status Thresholds:
 * 90 - 100: EXCELLENT ("Complete & Ready to Send")
 * 75 - 89:  GOOD ("Strong, Minor Gaps")
 * 50 - 74:  NEEDS_IMPROVEMENT ("Significant Gaps Detected")
 * 0  - 49:  INCOMPLETE ("High Risk / Missing Critical Sections")
 *
 * Supports Gemini API if GEMINI_API_KEY is configured.
 * Provides a deterministic, intelligent semantic heuristic analyzer if API key is not set.
 */

const https = require('https');

const ADVISORY_NOTICE = 'The completeness score is advisory and does not constitute a legal certification or guarantee of project delivery.';

const CATEGORY_DEFINITIONS = [
  { id: 'project_overview', name: 'Project Overview', weight: 7 },
  { id: 'client_requirements', name: 'Client Requirements', weight: 7 },
  { id: 'scope_of_work', name: 'Scope of Work', weight: 10 },
  { id: 'deliverables', name: 'Deliverables Breakdown', weight: 10 },
  { id: 'technical_requirements', name: 'Technical Requirements', weight: 7 },
  { id: 'project_timeline', name: 'Project Timeline', weight: 7 },
  { id: 'pricing_breakdown', name: 'Pricing & Cost Breakdown', weight: 8 },
  { id: 'payment_terms', name: 'Payment Terms & Milestones', weight: 8 },
  { id: 'revision_policy', name: 'Revision Policy', weight: 6 },
  { id: 'maintenance_support', name: 'Maintenance & Support SLA', weight: 6 },
  { id: 'ip_ownership', name: 'Intellectual Property & Ownership', weight: 6 },
  { id: 'acceptance_criteria', name: 'Acceptance Criteria & UAT', weight: 6 },
  { id: 'client_responsibilities', name: 'Client Responsibilities & Comms', weight: 4 },
  { id: 'cancellation_termination', name: 'Cancellation & Termination', weight: 4 },
  { id: 'data_privacy_security', name: 'Data Privacy & Security', weight: 4 },
];

/**
 * Intelligent Rule-Based Semantic Heuristic Analyzer
 */
function analyzeRuleBased(proposal) {
  const title = (proposal.project_title || proposal.projectTitle || proposal.title || '').trim();
  const desc = (proposal.description || proposal.project_overview || '').trim();
  const scope = (proposal.scope || proposal.scope_of_work || '').trim();
  const terms = (proposal.terms || proposal.terms_and_conditions || '').trim();
  const timeline = (proposal.timeline || proposal.project_timeline || '').trim();
  const price = Number(proposal.price || proposal.total_cost || proposal.amount || 0);

  let deliverables = [];
  if (Array.isArray(proposal.deliverables)) {
    deliverables = proposal.deliverables;
  } else if (typeof proposal.deliverables === 'string') {
    try { deliverables = JSON.parse(proposal.deliverables); } catch (e) { deliverables = []; }
  }

  let milestones = [];
  const rawMilestones = proposal.payment_milestones || proposal.paymentMilestones || proposal.milestones;
  if (Array.isArray(rawMilestones)) {
    milestones = rawMilestones;
  } else if (typeof rawMilestones === 'string') {
    try { milestones = JSON.parse(rawMilestones); } catch (e) { milestones = []; }
  }

  const combinedText = `${title} ${desc} ${scope} ${terms} ${timeline}`.toLowerCase();
  const combinedUpper = `${title} ${desc} ${scope} ${terms} ${timeline}`;

  const categoryResults = [];
  const risks = [];
  const contradictions = [];
  const priorityActions = [];

  let earnedPoints = 0;
  let totalApplicableWeight = 0;

  // Helper evaluator
  function addCategory(catDef, status, points, explanation, agencyView, clientView, missing, riskLevel, action, patch) {
    categoryResults.push({
      id: catDef.id,
      name: catDef.name,
      weight: catDef.weight,
      status, // COMPLETE | INCOMPLETE | UNCLEAR | NOT_APPLICABLE
      score: points,
      explanation,
      agencyPerspective: agencyView,
      clientPerspective: clientView,
      missingInformation: missing,
      riskLevel, // HIGH | MEDIUM | LOW
      recommendedAction: action,
      suggestedPatch: patch || null,
    });

    if (status !== 'NOT_APPLICABLE') {
      totalApplicableWeight += catDef.weight;
      earnedPoints += points;
    }

    if (status === 'INCOMPLETE' || status === 'UNCLEAR') {
      if (patch) {
        priorityActions.push({
          id: `act_${catDef.id}`,
          title: `Fix ${catDef.name}`,
          category: catDef.name,
          riskLevel,
          recommendation: action,
          fieldToUpdate: patch.fieldToUpdate,
          suggestedValue: patch.suggestedValue,
          actionLabel: patch.actionLabel || `Add ${catDef.name} to Proposal`,
        });
      }
    }
  }

  // 1. Project Overview (weight 7)
  const descWords = desc.split(/\s+/).filter(Boolean).length;
  const hasObjectives = /objective|goal|roi|target|outcome|kpi|purpose|problem/i.test(desc + ' ' + title);
  if (descWords >= 30 && hasObjectives) {
    addCategory(
      CATEGORY_DEFINITIONS[0],
      'COMPLETE',
      7,
      'Project purpose, business problem, and expected strategic outcomes are clearly documented.',
      'Agency has explicit alignment on high-level success definitions.',
      'Client understands the exact business challenge being addressed.',
      [],
      'LOW',
      'Maintain clear alignment during kickoff meetings.'
    );
  } else if (descWords >= 10) {
    addCategory(
      CATEGORY_DEFINITIONS[0],
      'UNCLEAR',
      4,
      'Project overview is brief. Business goals and expected ROI outcomes are implicit or undefined.',
      'Risk of misalignment if the client expects unstated strategic consulting.',
      'Client may lack conviction regarding measurable project ROI.',
      ['Measurable business KPIs', 'Explicit problem statement'],
      'MEDIUM',
      'Detail 2-3 concrete business objectives and key performance indicators.',
      {
        fieldToUpdate: 'description',
        suggestedValue: `${desc ? desc + '\n\n' : ''}BUSINESS OBJECTIVES:\n1. Solve core operational bottlenecks through automated processing.\n2. Target a measurable 40%+ reduction in manual workflows within 60 days of launch.`,
        actionLabel: 'Append Business Objectives to Overview',
      }
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[0],
      'INCOMPLETE',
      1,
      'Project overview is missing or only contains a placeholder sentence.',
      'Critical risk: Unanchored project scope allows client scope inflation.',
      'Client cannot verify if the agency understood their fundamental goals.',
      ['Project background', 'Business problem description', 'Target outcomes'],
      'HIGH',
      'Add a dedicated project summary detailing the business problem and desired outcome.',
      {
        fieldToUpdate: 'description',
        suggestedValue: `The primary objective of this project is to deliver a reliable, enterprise-grade digital solution that addresses existing process inefficiencies, ensures high scalability, and delivers measurable ROI for the client.`,
        actionLabel: 'Add Standard Project Overview',
      }
    );
    risks.push({
      id: 'risk_overview',
      title: 'Ambiguous Project Intent',
      explanation: 'Without a clear business overview, neither party shares a unified definition of success.',
      section: 'Project Overview',
      whyItMatters: 'Leads to kickoff friction and subjective disputes over whether the project succeeded.',
      recommendedAction: 'Document the specific commercial challenge being addressed.',
      severity: 'HIGH',
    });
  }

  // 2. Client Requirements (weight 7)
  const hasRequirements = /requirement|functional|constraint|specification|must have|feature list|user need|portal|syncing|reconciliation|system|workflow|invoice/i.test(combinedText);
  if (hasRequirements && (descWords >= 10 || scope.length > 30)) {
    addCategory(
      CATEGORY_DEFINITIONS[1],
      'COMPLETE',
      7,
      'Client expectations and functional requirements are documented with sufficient granularity.',
      'Clear baseline protecting against after-the-fact feature additions.',
      'Client can confirm their key operational requirements are captured.',
      [],
      'LOW',
      'Revalidate requirements during sprint zero.'
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[1],
      'INCOMPLETE',
      2,
      'Lacks an explicit list of functional requirements or client-side operational constraints.',
      'Agency may be blindsided by implicit expectations during development.',
      'Client risks receiving software that misses crucial workflow edge-cases.',
      ['Functional feature requirements', 'Operational & performance constraints'],
      'HIGH',
      'Specify user roles, primary functional workflows, and technical constraints.',
      {
        fieldToUpdate: 'description',
        suggestedValue: `${desc ? desc + '\n\n' : ''}FUNCTIONAL REQUIREMENTS:\n- Multi-role user access management and secure authentication.\n- Real-time data processing and automated activity reporting.\n- Responsive web portal compliant with modern browser standards.`,
        actionLabel: 'Insert Core Requirements',
      }
    );
    risks.push({
      id: 'risk_requirements',
      title: 'Implicit Requirements Gap',
      explanation: 'Proposal does not delineate functional requirements from nice-to-have features.',
      section: 'Client Requirements',
      whyItMatters: 'Clients frequently interpret silence as inclusion of complex custom workflows.',
      recommendedAction: 'Detail mandatory functional specifications.',
      severity: 'HIGH',
    });
  }

  // 3. Scope of Work (weight 10)
  const scopeWords = scope.split(/\s+/).filter(Boolean).length;
  const mentionsExclusions = /exclude|out of scope|exclusion|not included|does not cover|boundaries/i.test(combinedText);
  if (scopeWords >= 25 && mentionsExclusions) {
    addCategory(
      CATEGORY_DEFINITIONS[2],
      'COMPLETE',
      10,
      'Comprehensive scope of work with both inclusions and explicit out-of-scope boundaries defined.',
      'Maximum legal and commercial protection against scope creep.',
      'Client knows exactly where agency responsibility begins and ends.',
      [],
      'LOW',
      'Use this scope as the benchmark for change request reviews.'
    );
  } else if (scopeWords >= 10 && mentionsExclusions) {
    addCategory(
      CATEGORY_DEFINITIONS[2],
      'COMPLETE',
      9,
      'Scope inclusions and explicit out-of-scope exclusions are defined.',
      'Protects against scope creep and unexpected client demands.',
      'Client understands key deliverable boundaries.',
      [],
      'LOW',
      'Elaborate on detailed workflows as sprints progress.'
    );
  } else if (scopeWords >= 10) {
    addCategory(
      CATEGORY_DEFINITIONS[2],
      'UNCLEAR',
      6,
      'Scope inclusions are stated, but explicit exclusions (out-of-scope items) are missing.',
      'Major risk: Client may assume mobile apps, 3rd party costs, or data migrations are included.',
      'Client may experience surprise change orders when requesting adjacent services.',
      ['Explicit out-of-scope exclusions', 'Third-party license cost boundaries'],
      'HIGH',
      'Add an explicit "Exclusions / Out of Scope" clause.',
      {
        fieldToUpdate: 'scope',
        suggestedValue: `${scope ? scope + '\n\n' : ''}EXCLUSIONS & BOUNDARIES:\n- Native mobile applications (iOS/Android) unless separately scoped.\n- Third-party API licensing, hosting fees, and gateway charges.\n- Legacy data extraction or custom migration scripts outside standard CSV templates.`,
        actionLabel: 'Append Scope Exclusions Clause',
      }
    );
    risks.push({
      id: 'risk_scope_exclusions',
      title: 'Unbounded Scope Liability',
      explanation: 'No explicit out-of-scope exclusions specified.',
      section: 'Scope of Work',
      whyItMatters: 'Undefined boundaries are the primary driver of unbilled agency work and project delays.',
      recommendedAction: 'Define 3-5 standard exclusions to protect agency margins.',
      severity: 'HIGH',
    });
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[2],
      'INCOMPLETE',
      2,
      'Scope of work is superficial or missing. Deliverables and technical tasks are unguided.',
      'Severe legal vulnerability; agency cannot enforce boundaries against scope creep.',
      'Client cannot verify if technical architectural tasks are accounted for.',
      ['Detailed technical scope', 'Scope boundary lines', 'Explicit exclusions'],
      'HIGH',
      'Construct a structured scope breakdown detailing architecture, core build, and testing.',
      {
        fieldToUpdate: 'scope',
        suggestedValue: `INCLUDED SCOPE:\n1. Architecture & Database Design\n2. Core Frontend & Backend API Development\n3. Integration Testing & Production Deployment\n\nEXCLUDED SCOPE:\n- Third-party hosting costs\n- Legacy data migration`,
        actionLabel: 'Create Standard Scope Structure',
      }
    );
  }

  // 4. Deliverables (weight 10)
  if (deliverables.length >= 3 && deliverables.every(d => (d.description || d.name) && d.acceptanceCriteria)) {
    addCategory(
      CATEGORY_DEFINITIONS[3],
      'COMPLETE',
      10,
      `${deliverables.length} distinct deliverables individually identified with descriptions and criteria.`,
      'Discrete delivery milestones ensure progressive sign-off and payment releases.',
      'Client has transparent visibility into verifiable project milestones.',
      [],
      'LOW',
      'Ensure progress is tracked against these exact deliverables.'
    );
  } else if (deliverables.length >= 2) {
    addCategory(
      CATEGORY_DEFINITIONS[3],
      'UNCLEAR',
      6,
      'Deliverables are listed, but some lack specific descriptions or acceptance criteria.',
      'Risk of subjective disputes upon delivery if acceptance standards are vague.',
      'Client may find it difficult to objectively verify whether milestone is completed.',
      ['Deliverable descriptions', 'Objective acceptance criteria'],
      'MEDIUM',
      'Attach clear acceptance criteria to every listed deliverable.',
      {
        fieldToUpdate: 'deliverables',
        suggestedValue: JSON.stringify(deliverables.map(d => ({
          ...d,
          acceptanceCriteria: d.acceptanceCriteria || 'Passes QA verification and client stakeholder sign-off within 5 business days.'
        })), null, 2),
        actionLabel: 'Attach Acceptance Criteria to Deliverables',
      }
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[3],
      'INCOMPLETE',
      2,
      'Zero or fewer than 2 deliverables defined. Project lacks modular completion checkpoints.',
      'Extreme cash-flow risk: all payment becomes tied to subjective project completion.',
      'Client has no intermediate checkpoints to monitor project velocity.',
      ['Itemized deliverables list', 'Individual completion criteria'],
      'HIGH',
      'Break the project into at least 3 tangible deliverables (e.g. Architecture, MVP, Production Release).',
      {
        fieldToUpdate: 'deliverables',
        suggestedValue: JSON.stringify([
          { name: 'System Architecture Specification', description: 'Technical design and schema documentation.', expectedCompletion: 'Week 2', acceptanceCriteria: 'Approved by Client CTO' },
          { name: 'Core MVP Platform', description: 'Working application with authentication and dashboard.', expectedCompletion: 'Week 5', acceptanceCriteria: 'Passes integration test suite' },
          { name: 'Production Rollout & UAT', description: 'Final production deployment, documentation, and training.', expectedCompletion: 'Week 8', acceptanceCriteria: 'Signed UAT sign-off' }
        ], null, 2),
        actionLabel: 'Populate Standard 3-Phase Deliverables',
      }
    );
    risks.push({
      id: 'risk_deliverables',
      title: 'Missing Modular Deliverables',
      explanation: 'Project lacks tangible intermediate deliverables.',
      section: 'Deliverables',
      whyItMatters: 'Increases the likelihood of all-or-nothing disputes at the very end of the engagement.',
      recommendedAction: 'Define phased milestone deliverables with verifiable outputs.',
      severity: 'HIGH',
    });
  }

  // 5. Technical Requirements (weight 7)
  const hasTech = /database|postgres|sql|api|react|node|cloud|aws|docker|security|backend|frontend|framework|stack|infrastructure|hosting/i.test(combinedText);
  if (hasTech && combinedText.length > 100) {
    addCategory(
      CATEGORY_DEFINITIONS[4],
      'COMPLETE',
      7,
      'Technical stack, integrations, and architectural dependencies are documented.',
      'Prevents tech stack mismatch or unexpected host environment constraints.',
      'Client IT team can assess security, scalability, and compatibility with existing infrastructure.',
      [],
      'LOW',
      'Confirm hosting credentials and repository access early.'
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[4],
      'INCOMPLETE',
      2,
      'Technology stack, hosting infrastructure, or 3rd-party API dependencies are not mentioned.',
      'Agency risks deploying onto unsuitable client servers or facing security review roadblocks.',
      'Client cannot verify if the delivered codebase matches their long-term IT roadmap.',
      ['Target programming languages/frameworks', 'Database engine', 'Cloud hosting assumptions'],
      'MEDIUM',
      'State the target technology stack, hosting tier, and third-party dependencies.',
      {
        fieldToUpdate: 'scope',
        suggestedValue: `${scope ? scope + '\n\n' : ''}TECHNICAL ARCHITECTURE:\n- Frontend: React / Next.js with responsive Tailwind UI.\n- Backend: Node.js / Express RESTful API.\n- Database: PostgreSQL with SSL encryption at rest and in transit.\n- Deployment: Docker containerized on AWS or client-designated cloud environment.`,
        actionLabel: 'Add Standard Architecture Stack to Scope',
      }
    );
  }

  // 6. Project Timeline (weight 7)
  const hasTimelineDuration = /week|month|day|schedule|kickoff|duration|deadline|milestone/i.test(timeline);
  const timelineWords = timeline.split(/\s+/).filter(Boolean).length;
  if (timelineWords >= 2 && hasTimelineDuration) {
    addCategory(
      CATEGORY_DEFINITIONS[5],
      'COMPLETE',
      7,
      `Project timeline defined: "${timeline}" with realistic delivery horizons.`,
      'Provides a defensible schedule protecting against unreasonable rush demands.',
      'Client can coordinate marketing, staff onboarding, and executive reviews around a real date.',
      [],
      'LOW',
      'Establish a weekly progress review cadence.'
    );
  } else if (timelineWords >= 1) {
    addCategory(
      CATEGORY_DEFINITIONS[5],
      'UNCLEAR',
      4,
      'Timeline duration is mentioned but lacks milestone checkpoints or dependency clauses.',
      'Agency may be blamed for delays caused by slow client feedback or late credentials.',
      'Client does not know when intermediate phases will be available for review.',
      ['Milestone dates', 'Client dependency delay clause'],
      'MEDIUM',
      'Clarify duration and state that timeline pauses pending required client feedback.',
      {
        fieldToUpdate: 'timeline',
        suggestedValue: `8 Weeks from Kickoff (Milestones: Wk 2 Architecture, Wk 5 MVP, Wk 8 Production). Subject to timely client asset delivery and feedback within 48 business hours.`,
        actionLabel: 'Update Timeline with Client Dependency Clause',
      }
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[5],
      'INCOMPLETE',
      1,
      'Project timeline is missing or unspecified.',
      'Agency cannot charge for extended timeline bloat; client can hold contract open indefinitely.',
      'Client has no estimated launch date to plan their business operations.',
      ['Estimated completion date', 'Kickoff schedule'],
      'HIGH',
      'Provide an estimated delivery duration (e.g. "8-10 Weeks from Kickoff").',
      {
        fieldToUpdate: 'timeline',
        suggestedValue: '8 Weeks from Kickoff & Initial Deposit',
        actionLabel: 'Set Standard 8-Week Timeline',
      }
    );
    risks.push({
      id: 'risk_timeline',
      title: 'Missing Delivery Schedule',
      explanation: 'No enforceable timeline is defined.',
      section: 'Project Timeline',
      whyItMatters: 'Allows open-ended project drag without financial remedies.',
      recommendedAction: 'Define target completion date and weekly review gates.',
      severity: 'HIGH',
    });
  }

  // 7. Pricing & Cost Breakdown (weight 8)
  if (price > 0) {
    const hasCurrency = /₹|inr|rs|\$|usd|eur|gbp/i.test(combinedText) || price >= 1000;
    addCategory(
      CATEGORY_DEFINITIONS[6],
      'COMPLETE',
      8,
      `Commercial investment specified: ${price.toLocaleString()} with transparent scope alignment.`,
      'Fixed financial contract with clear monetary parameters.',
      'Client can budget total expenditure without hidden fees.',
      [],
      'LOW',
      'Ensure invoicing details are ready upon signature.'
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[6],
      'INCOMPLETE',
      0,
      'Total project investment is zero or missing.',
      'Commercial invalidity: Proposal cannot be legally executed without consideration.',
      'Client cannot make financial purchasing decisions.',
      ['Total project fee', 'Currency specification'],
      'HIGH',
      'Specify total project fee and invoicing currency.',
      {
        fieldToUpdate: 'price',
        suggestedValue: 45000,
        actionLabel: 'Set Commercial Price',
      }
    );
    risks.push({
      id: 'risk_pricing',
      title: 'Unspecified Commercial Value',
      explanation: 'No total price or currency has been entered.',
      section: 'Pricing',
      whyItMatters: 'Proposal is legally unenforceable without stated financial consideration.',
      recommendedAction: 'Enter the agreed commercial price.',
      severity: 'HIGH',
    });
  }

  // 8. Payment Terms & Milestones (weight 8)
  const totalPercentage = milestones.reduce((sum, m) => sum + Number(m.percentage || 0), 0);
  const totalMilestoneAmt = milestones.reduce((sum, m) => sum + Number(m.amount || 0), 0);
  const hasAdvance = milestones.some(m => /deposit|advance|kickoff|initial/i.test(m.label || m.name || ''));

  if (milestones.length >= 2 && (Math.abs(totalPercentage - 100) <= 1 || (price > 0 && Math.abs(totalMilestoneAmt - price) < 10))) {
    addCategory(
      CATEGORY_DEFINITIONS[7],
      'COMPLETE',
      8,
      `${milestones.length} payment milestones summing to 100% of project investment.`,
      'Structured cash-flow with upfront deposit and milestone release gates.',
      'Client pays only upon verified deliverable milestones.',
      [],
      'LOW',
      'Link milestone approvals directly to deal room sign-offs.'
    );
  } else if (milestones.length >= 1) {
    addCategory(
      CATEGORY_DEFINITIONS[7],
      'UNCLEAR',
      4,
      `Milestones sum to ${totalPercentage}% (must total exactly 100%).`,
      'Unallocated balance creates cash-flow vulnerability and accounting discrepancies.',
      'Client does not know when remaining balance will be billed.',
      ['100% milestone allocation', 'Advance deposit percentage'],
      'HIGH',
      'Rebalance payment milestones so the sum equals 100%.',
      {
        fieldToUpdate: 'payment_milestones',
        suggestedValue: JSON.stringify([
          { label: 'Initial Project Kickoff Deposit', percentage: 40, amount: Math.round(price * 0.4) },
          { label: 'Core MVP Milestone Handover', percentage: 35, amount: Math.round(price * 0.35) },
          { label: 'Final UAT Sign-off & Production Launch', percentage: 25, amount: Math.round(price * 0.25) }
        ], null, 2),
        actionLabel: 'Rebalance Milestones to 40% / 35% / 25%',
      }
    );
    contradictions.push({
      id: 'contra_milestones_sum',
      title: 'Payment Milestones Do Not Equal 100%',
      contradictoryStatements: [
        `Configured milestones total ${totalPercentage}%`,
        'Total contract investment requires 100% allocation'
      ],
      sectionsInvolved: ['Payment Terms', 'Pricing'],
      explanation: `Configured payment milestones sum to ${totalPercentage}%, leaving ${100 - totalPercentage}% unbilled or disputed.`,
      suggestedCorrection: 'Adjust milestone percentages to total exactly 100% across kickoff, delivery, and handover.',
    });
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[7],
      'INCOMPLETE',
      1,
      'No structured payment schedule or advance deposit defined.',
      'High financial exposure: Agency risks doing 100% of the work without payment security.',
      'Client lacks clarity on invoice timing and billing schedule.',
      ['Kickoff deposit percentage', 'Milestone payment triggers'],
      'HIGH',
      'Define a 3-part milestone schedule with a 40% initial deposit.',
      {
        fieldToUpdate: 'payment_milestones',
        suggestedValue: JSON.stringify([
          { label: 'Kickoff Deposit', percentage: 40, amount: Math.round(price * 0.4) },
          { label: 'MVP Delivery', percentage: 35, amount: Math.round(price * 0.35) },
          { label: 'Final Handover', percentage: 25, amount: Math.round(price * 0.25) }
        ], null, 2),
        actionLabel: 'Insert Standard 3-Stage Milestone Schedule',
      }
    );
    risks.push({
      id: 'risk_milestones',
      title: 'Unsecured Payment Schedule',
      explanation: 'No deposit or milestone payments configured.',
      section: 'Payment Terms',
      whyItMatters: 'Agency incurs high labor costs with no guaranteed payment prior to delivery.',
      recommendedAction: 'Require a 40% upfront deposit before commencing work.',
      severity: 'HIGH',
    });
  }

  // 9. Revision Policy (weight 6)
  const hasRevisions = /revision|round of review|feedback cycle|review cycle|modifications/i.test(terms);
  const mentionsRevisionLimit = /\b([1-3])\s*(round|revision|review)/i.test(terms);
  if (hasRevisions && mentionsRevisionLimit) {
    addCategory(
      CATEGORY_DEFINITIONS[8],
      'COMPLETE',
      6,
      'Explicit revision allowance (e.g. 2 rounds) and additional review boundaries defined.',
      'Protects against endless cycles of subjective client aesthetic tweaks.',
      'Client understands how feedback rounds are budgeted and scheduled.',
      [],
      'LOW',
      'Track revision rounds explicitly in deal room comments.'
    );
  } else if (hasRevisions) {
    addCategory(
      CATEGORY_DEFINITIONS[8],
      'UNCLEAR',
      3,
      'Mentions revisions but does not state an exact numerical cap on allowed rounds.',
      'Client may assume unlimited free revisions until arbitrary perfection.',
      'Client has no clear guideline on consolidating team feedback.',
      ['Exact numerical limit on revision rounds', 'Hourly rate for extra revisions'],
      'MEDIUM',
      'Define an explicit limit (e.g. "Includes up to 2 rounds of design revisions").',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}REVISION POLICY:\nIncludes up to two (2) rounds of client review and revisions per deliverable. Subsequent revisions or changes outside approved specifications will be billed at $75/hr upon written authorization.`,
        actionLabel: 'Add Explicit 2-Round Revision Limit to Terms',
      }
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[8],
      'INCOMPLETE',
      1,
      'No revision policy found in terms or agreement clauses.',
      'High risk: Client can delay final acceptance by demanding perpetual minor changes.',
      'Client lacks guidance on consolidating organizational feedback.',
      ['Revision cap', 'Additional revision billing mechanism'],
      'HIGH',
      'Add a revision policy clause stating allowed rounds and billing for excess changes.',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}REVISION POLICY:\nProposal includes up to 2 structured revision cycles. Additional revisions beyond 2 rounds are billed at standard agency rates.`,
        actionLabel: 'Add Revision Clause to Terms',
      }
    );
    risks.push({
      id: 'risk_revisions',
      title: 'Infinite Revision Loop Risk',
      explanation: 'No cap on design or code revisions.',
      section: 'Revision Policy',
      whyItMatters: 'Without limits, clients often iterate indefinitely without approving milestones or releasing funds.',
      recommendedAction: 'Cap revisions at 2 rounds with hourly billing for additional requests.',
      severity: 'HIGH',
    });
  }

  // 10. Maintenance & Support (weight 6)
  const hasMaintenance = /maintenance|warranty|bug fix|support|sla|post-launch|post launch/i.test(terms);
  const hasDuration = /30 days|60 days|90 days|1 month|3 months|1 year/i.test(terms);
  if (hasMaintenance && hasDuration) {
    addCategory(
      CATEGORY_DEFINITIONS[9],
      'COMPLETE',
      6,
      'Post-launch warranty duration and bug-fix responsibilities clearly demarcated.',
      'Prevents clients demanding free feature additions disguised as maintenance months later.',
      'Client receives guaranteed support coverage for critical launch defects.',
      [],
      'LOW',
      'Offer optional monthly retainer for maintenance after warranty expires.'
    );
  } else if (hasMaintenance) {
    addCategory(
      CATEGORY_DEFINITIONS[9],
      'UNCLEAR',
      3,
      'Maintenance is mentioned, but the exact warranty timeframe or support scope is undefined.',
      'Agency may be expected to fix bugs indefinitely without ongoing compensation.',
      'Client does not know when warranty expires or what support SLA to expect.',
      ['Warranty duration (e.g. 30 days)', 'Support response time SLA'],
      'MEDIUM',
      'Specify a 30-day post-launch warranty covering critical bug fixes.',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}POST-LAUNCH WARRANTY & SUPPORT:\nAgency provides a 30-day warranty following production launch covering all critical and high-severity bug fixes. Ongoing maintenance beyond 30 days is available under an optional monthly support agreement.`,
        actionLabel: 'Add 30-Day Warranty Clause',
      }
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[9],
      'INCOMPLETE',
      1,
      'No post-launch maintenance, warranty, or bug-fix clause included.',
      'Dispute vulnerability: Does the agency fix bugs found 3 weeks after launch for free or not?',
      'Client lacks confidence in project reliability after final handover.',
      ['Warranty period', 'Bug resolution commitment', 'Ongoing retainer options'],
      'MEDIUM',
      'Include a standard 30-day bug-fix warranty clause.',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}WARRANTY:\nIncludes 30 calendar days of post-deployment bug fix support for issues directly related to the contracted scope.`,
        actionLabel: 'Insert Standard Warranty Clause',
      }
    );
  }

  // 11. Intellectual Property & Ownership (weight 6)
  const hasIp = /intellectual property|ip ownership|source code|copyright|transfer of rights|proprietary rights/i.test(terms);
  const mentionsPaymentTrigger = /upon full payment|upon final payment|receipt of payment|100% payment/i.test(terms);
  if (hasIp && mentionsPaymentTrigger) {
    addCategory(
      CATEGORY_DEFINITIONS[10],
      'COMPLETE',
      6,
      'IP ownership and source code transfer clearly tied to receipt of full final payment.',
      'Crucial legal leverage: Agency retains ownership until all invoices are satisfied.',
      'Client receives unencumbered ownership of custom deliverables upon contract completion.',
      [],
      'LOW',
      'Provide clean repository handover upon final payment receipt.'
    );
  } else if (hasIp) {
    addCategory(
      CATEGORY_DEFINITIONS[10],
      'UNCLEAR',
      3,
      'IP transfer is mentioned, but does not explicitly require full payment receipt before rights transfer.',
      'Agency could lose legal title to code before receiving the final payment balance.',
      'Client needs confirmation that pre-existing agency libraries remain licensed.',
      ['Explicit condition that IP transfers ONLY upon receipt of 100% payment'],
      'HIGH',
      'Update IP clause so ownership transfers only upon receipt of full final payment.',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}INTELLECTUAL PROPERTY:\nAll custom source code and project deliverables shall transfer exclusively to the Client upon receipt of 100% of agreed contract fees. Agency retains rights to its pre-existing core libraries and reusable components.`,
        actionLabel: 'Add Conditional IP Transfer Clause',
      }
    );
    risks.push({
      id: 'risk_ip_premature',
      title: 'Premature IP Transfer Vulnerability',
      explanation: 'IP clause does not condition source code rights transfer on receipt of full payment.',
      section: 'Intellectual Property',
      whyItMatters: 'If a client defaults on the final milestone, the agency may not be able to reclaim proprietary code.',
      recommendedAction: 'Condition IP ownership transfer explicitly on receipt of full contract consideration.',
      severity: 'HIGH',
    });
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[10],
      'INCOMPLETE',
      0,
      'Zero mention of Intellectual Property, code copyright, or repository ownership.',
      'Severe legal hazard: Ownership of custom software remains legally ambiguous.',
      'Client cannot prove clean IP ownership to their board, auditors, or investors.',
      ['Source code ownership clause', 'Pre-existing agency tools disclaimer', 'Payment trigger condition'],
      'HIGH',
      'Insert standard IP clause protecting both parties upon final invoice settlement.',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}INTELLECTUAL PROPERTY & OWNERSHIP:\nUpon receipt of 100% final payment, all custom source code, documentation, and digital assets created specifically for this project transfer to the Client. Pre-existing proprietary agency libraries remain licensed royalty-free for client use.`,
        actionLabel: 'Add Standard IP Ownership Clause to Terms',
      }
    );
    risks.push({
      id: 'risk_ip_missing',
      title: 'No IP Ownership Clause',
      explanation: 'Proposal does not define who owns the resulting source code.',
      section: 'Intellectual Property',
      whyItMatters: 'Can result in expensive copyright litigation and freezes on client asset deployments.',
      recommendedAction: 'Add explicit IP ownership transfer terms.',
      severity: 'HIGH',
    });
  }

  // 12. Acceptance Criteria & UAT (weight 6)
  const hasAcceptance = deliverables.some(d => d.acceptanceCriteria && d.acceptanceCriteria.length > 5) ||
    /acceptance|uat|sign-off|approval criteria|deemed accepted|inspection period/i.test(terms);
  if (hasAcceptance) {
    addCategory(
      CATEGORY_DEFINITIONS[11],
      'COMPLETE',
      6,
      'Client acceptance criteria, UAT testing process, or deemed-accepted conditions established.',
      'Prevents client ghosting during review; milestones are deemed accepted after standard review window.',
      'Client has an objective testing protocol for verifying deliverables before payment.',
      [],
      'LOW',
      'Provide structured test checklists during UAT delivery.'
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[11],
      'INCOMPLETE',
      1,
      'Deliverables lack objective test approval conditions and inspection timeframes.',
      'Agency cannot compel sign-off if client indefinitely delays testing and approval.',
      'Client lacks transparent criteria on what constitutes a passed milestone.',
      ['Inspection timeframe (e.g. 5 business days)', 'Deemed accepted condition if no response'],
      'HIGH',
      'Add a deemed-accepted clause (e.g. deliverables deemed approved if no written feedback within 5 days).',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}ACCEPTANCE & UAT:\nClient shall have five (5) business days from deliverable notification to review and test. Deliverables shall be deemed approved and accepted if no specific written defect report is received within this inspection period.`,
        actionLabel: 'Add 5-Day Acceptance & UAT Clause',
      }
    );
    risks.push({
      id: 'risk_acceptance',
      title: 'No Milestone Sign-off Protocol',
      explanation: 'Deliverables lack inspection timeframes and deemed-acceptance rules.',
      section: 'Acceptance Criteria',
      whyItMatters: 'Clients frequently stall projects by never formally signing off on completed milestones.',
      recommendedAction: 'Add a 5-day deemed accepted clause.',
      severity: 'HIGH',
    });
  }

  // 13. Client Responsibilities & Communication (weight 4)
  const hasClientResponsibilities = /client responsibilit|client obligation|access|credentials|point of contact|feedback timeframe|delays/i.test(combinedText);
  if (hasClientResponsibilities) {
    addCategory(
      CATEGORY_DEFINITIONS[12],
      'COMPLETE',
      4,
      'Required client inputs (credentials, brand assets, feedback turnarounds) clearly defined.',
      'Agency is legally insulated against delays caused by unprovided client inputs.',
      'Client understands their operational obligations to keep the project on schedule.',
      [],
      'LOW',
      'Collect all required API credentials during kickoff.'
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[12],
      'INCOMPLETE',
      1,
      'Lacks clear definition of client obligations, feedback turnarounds, and single point of contact.',
      'Agency cannot pause project timelines when waiting for client assets or feedback.',
      'Client team may experience confusion regarding internal communication responsibilities.',
      ['Client asset submission deadlines', 'Designated single point of contact'],
      'MEDIUM',
      'Specify that client must provide assets and feedback within 48-72 business hours.',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}CLIENT RESPONSIBILITIES:\nClient agrees to designate a single primary point of contact and provide necessary credentials, third-party accesses, and feedback within three (3) business days of request. Project timelines automatically extend by any delay in receiving required client inputs.`,
        actionLabel: 'Add Client Responsibilities & Delay Protection',
      }
    );
  }

  // 14. Cancellation & Termination (weight 4)
  const hasCancellation = /cancellation|termination|terminate|cancel|kill fee|severance|breach/i.test(terms);
  if (hasCancellation) {
    addCategory(
      CATEGORY_DEFINITIONS[13],
      'COMPLETE',
      4,
      'Cancellation procedures, notice periods, and payment obligations upon termination defined.',
      'Protects agency from sudden cancellation without compensation for work completed.',
      'Client understands their exit options and notice requirements if priorities change.',
      [],
      'LOW',
      'Ensure work log records are kept up to date.'
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[13],
      'INCOMPLETE',
      1,
      'No cancellation, early termination, or kill-fee clause found in terms.',
      'If client cancels halfway, agency may struggle to recover accrued development costs.',
      'Client lacks a documented exit mechanism if project feasibility changes.',
      ['Written notice period (e.g. 14 days)', 'Payment of work completed to date clause'],
      'MEDIUM',
      'Add a mutual termination clause with pro-rata compensation for work completed.',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}TERMINATION:\nEither party may terminate this agreement upon fourteen (14) days written notice. In the event of early termination, Client shall pay for all hours worked and milestone progress achieved up to the effective termination date.`,
        actionLabel: 'Add Mutual 14-Day Termination Clause',
      }
    );
  }

  // 15. Data Privacy & Security (weight 4)
  const hasSecurity = /security|privacy|confidential|nda|gdpr|data protection|ssl|encryption/i.test(combinedText);
  if (hasSecurity) {
    addCategory(
      CATEGORY_DEFINITIONS[14],
      'COMPLETE',
      4,
      'Data security practices, confidentiality, and data privacy safeguards documented.',
      'Agency complies with standard confidentiality and secure engineering expectations.',
      'Client enterprise security and legal compliance requirements are satisfied.',
      [],
      'LOW',
      'Execute standard mutual NDA alongside proposal.'
    );
  } else {
    addCategory(
      CATEGORY_DEFINITIONS[14],
      'INCOMPLETE',
      1,
      'Lacks explicit confidentiality, data privacy, or production security commitments.',
      'Potential compliance roadblock for corporate or enterprise client procurement.',
      'Client cannot verify that proprietary business data will be handled securely.',
      ['Confidentiality clause', 'Industry-standard encryption commitments'],
      'LOW',
      'Add a mutual confidentiality and data protection commitment clause.',
      {
        fieldToUpdate: 'terms',
        suggestedValue: `${terms ? terms + '\n\n' : ''}CONFIDENTIALITY & SECURITY:\nBoth parties agree to treat all shared proprietary data, architectures, and business materials as strictly confidential. Agency implements industry-standard encryption and security best practices for all delivered systems.`,
        actionLabel: 'Add Standard Confidentiality & Security Clause',
      }
    );
  }

  // Contradiction Check: Timeline vs Deliverables schedules
  const mentionsWeeks = (timeline.match(/(\d+)\s*week/i) || [])[1];
  if (mentionsWeeks && deliverables.length > 0) {
    const totalWeeks = parseInt(mentionsWeeks, 10);
    const maxDeliverableWeek = deliverables.reduce((max, d) => {
      const match = (d.expectedCompletion || '').match(/week\s*(\d+)/i);
      return match ? Math.max(max, parseInt(match[1], 10)) : max;
    }, 0);

    if (maxDeliverableWeek > totalWeeks) {
      contradictions.push({
        id: 'contra_timeline_deliverables',
        title: 'Deliverables Exceed Overall Project Timeline',
        contradictoryStatements: [
          `Overall timeline stated as "${timeline}" (${totalWeeks} weeks)`,
          `Deliverable schedule references "Week ${maxDeliverableWeek}"`
        ],
        sectionsInvolved: ['Project Timeline', 'Deliverables'],
        explanation: `Individual deliverables are scheduled out through Week ${maxDeliverableWeek}, but the overall project timeline is stated as only ${totalWeeks} weeks.`,
        suggestedCorrection: `Align overall timeline to at least ${maxDeliverableWeek} weeks, or accelerate deliverable completion targets.`,
      });
    }
  }

  // Contradiction Check: Exclusions vs Scope promises
  if (/excludes?\s+mobile/i.test(combinedText) && /mobile\s+app\s+development/i.test(scope)) {
    contradictions.push({
      id: 'contra_mobile_scope',
      title: 'Mobile Scope Conflict',
      contradictoryStatements: [
        'Scope includes mobile application development',
        'Exclusions clause states mobile apps are excluded'
      ],
      sectionsInvolved: ['Scope of Work', 'Terms / Exclusions'],
      explanation: 'Proposal both includes and excludes mobile app deliverables.',
      suggestedCorrection: 'Clarify whether mobile web responsiveness or native iOS/Android apps are being built.',
    });
  }

  // Calculate Completeness Score
  const safeTotalWeight = totalApplicableWeight > 0 ? totalApplicableWeight : 100;
  const score = Math.round((earnedPoints / safeTotalWeight) * 100);

  // Generate Probing Discovery Questions based on detected gaps and proposal context
  const probingQuestions = [];
  const strategicAdvice = [];

  // Gap-driven clarifying questions
  categoryResults.forEach((cat) => {
    if (cat.status === 'INCOMPLETE' || cat.status === 'UNCLEAR') {
      if (cat.id === 'project_overview') {
        probingQuestions.push({
          id: 'q_overview',
          category: 'Business Objectives',
          priority: 'High',
          question: 'What specific commercial KPI or operational metric will leadership use to measure the success of this project (e.g. 40% reduction in processing time, 99.9% uptime)?',
          rationale: 'Unanchored project goals create subjective disputes over whether the deliverables fulfilled client expectations.',
          targetAudience: 'Client Leadership',
        });
      } else if (cat.id === 'client_requirements') {
        probingQuestions.push({
          id: 'q_reqs',
          category: 'Functional Requirements',
          priority: 'Critical',
          question: 'Are there specific legacy software systems, existing databases, or third-party CRM/ERP workflows that must integrate with this platform?',
          rationale: 'Undocumented external dependencies are the leading cause of sprint delays and architectural rework.',
          targetAudience: 'Client Technical Lead',
        });
      } else if (cat.id === 'scope_of_work') {
        probingQuestions.push({
          id: 'q_scope',
          category: 'Scope Boundaries',
          priority: 'Critical',
          question: 'Can the client confirm that third-party software licenses, cloud server hosting fees, and native mobile apps are excluded from this baseline scope?',
          rationale: 'Clarifying exclusions early protects agency gross margins and eliminates surprise change orders.',
          targetAudience: 'Client Product Owner',
        });
      } else if (cat.id === 'deliverables') {
        probingQuestions.push({
          id: 'q_deliv',
          category: 'Milestone Deliverables',
          priority: 'High',
          question: 'What exact acceptance artifacts or testing reports does the client require before releasing each intermediate milestone payment?',
          rationale: 'Objective deliverable checklists enable progressive sign-offs and prevent all-or-nothing delivery friction.',
          targetAudience: 'Client Project Manager',
        });
      } else if (cat.id === 'technical_requirements') {
        probingQuestions.push({
          id: 'q_tech',
          category: 'Technical Architecture',
          priority: 'High',
          question: 'Will the client provide dedicated cloud infrastructure access (e.g. AWS/GCP/Azure) with required deployment permissions, or must the agency provision hosting?',
          rationale: 'Server environment readiness directly dictates continuous delivery pipelines and release timelines.',
          targetAudience: 'Client DevOps / IT',
        });
      } else if (cat.id === 'project_timeline') {
        probingQuestions.push({
          id: 'q_time',
          category: 'Delivery Schedule',
          priority: 'Medium',
          question: 'Are there any corporate blackouts, marketing launch deadlines, or executive availability constraints that could affect project review turnarounds?',
          rationale: 'Timeline pauses caused by client-side delays should not penalize agency delivery commitments.',
          targetAudience: 'Client Stakeholder',
        });
      } else if (cat.id === 'pricing_breakdown') {
        probingQuestions.push({
          id: 'q_price',
          category: 'Commercial Terms',
          priority: 'Critical',
          question: 'Is this commercial quote understood as a fixed-price engagement for the agreed scope, with subsequent additions handled via formal change requests?',
          rationale: 'Establishes clear financial boundaries before signing.',
          targetAudience: 'Client Finance & Procurement',
        });
      } else if (cat.id === 'payment_terms') {
        probingQuestions.push({
          id: 'q_pay',
          category: 'Cash Flow & Invoicing',
          priority: 'Critical',
          question: 'Can the client accounts payable team commit to a 10-day invoice settlement turnaround following DealForge milestone sign-off?',
          rationale: 'Guarantees steady agency cash flow throughout the development lifecycle.',
          targetAudience: 'Client Accounts Payable',
        });
      } else if (cat.id === 'revision_policy') {
        probingQuestions.push({
          id: 'q_rev',
          category: 'Design & Code Reviews',
          priority: 'High',
          question: 'How will client stakeholder feedback be consolidated into a single unified changelog for each of the two allowed revision cycles?',
          rationale: 'Prevents conflicting feedback from multiple client stakeholders and endless rework loops.',
          targetAudience: 'Client Project Manager',
        });
      } else if (cat.id === 'maintenance_support') {
        probingQuestions.push({
          id: 'q_maint',
          category: 'Post-Launch SLA',
          priority: 'Medium',
          question: 'Does the client anticipate needing extended 24/7 on-call SLA support or an ongoing monthly maintenance retainer after the 30-day warranty expires?',
          rationale: 'Opens up an immediate recurring revenue opportunity for post-launch retainer contracts.',
          targetAudience: 'Client Operations Lead',
        });
      } else if (cat.id === 'ip_ownership') {
        probingQuestions.push({
          id: 'q_ip',
          category: 'Legal & Intellectual Property',
          priority: 'Critical',
          question: 'Is the client in agreement that custom code ownership transfers upon 100% final invoice payment, while pre-existing agency libraries remain licensed royalty-free?',
          rationale: 'Critical legal protection against client non-payment or premature code usage.',
          targetAudience: 'Client Legal Counsel',
        });
      } else if (cat.id === 'acceptance_criteria') {
        probingQuestions.push({
          id: 'q_uat',
          category: 'User Acceptance Testing (UAT)',
          priority: 'High',
          question: 'Who is the single designated client signatory authorized to grant UAT approval within the standard 5 business day inspection window?',
          rationale: 'Eliminates review bottlenecks and empowers the deemed-acceptance protection mechanism.',
          targetAudience: 'Client Sponsor',
        });
      }
    }
  });

  // Domain-specific probing questions based on keywords
  if (/e-?commerce|checkout|payment|cart|billing|stripe/i.test(combinedText)) {
    probingQuestions.push({
      id: 'q_dom_pay',
      category: 'Payment Integration',
      priority: 'Critical',
      question: 'Which specific payment gateways (e.g. Stripe, Razorpay) and currencies must be supported at launch, and will multi-currency exchange be required?',
      rationale: 'Payment gateways have distinct regulatory, webhook, and fee structures that directly dictate backend architecture.',
      targetAudience: 'Client Product Team',
    });
  }
  if (/auth|login|role|portal|admin|permission/i.test(combinedText)) {
    probingQuestions.push({
      id: 'q_dom_auth',
      category: 'Access Control',
      priority: 'High',
      question: 'What user roles and permission tiers are needed (e.g. Super Admin, Editor, Viewer), and is Enterprise SSO (Google Workspace, Okta) required?',
      rationale: 'Granular Role-Based Access Control requires distinct database schema permissions and middleware guards.',
      targetAudience: 'Client Security Officer',
    });
  }
  if (/data|migration|legacy|database|import/i.test(combinedText)) {
    probingQuestions.push({
      id: 'q_dom_data',
      category: 'Data Migration',
      priority: 'High',
      question: 'Does existing legacy customer or transaction data need to be migrated into the new system, and in what format will it be provided?',
      rationale: 'Historical data cleansing and ETL migration can consume 20-30% of total project timeline if unbudgeted.',
      targetAudience: 'Client Database Admin',
    });
  }

  // Strategic Executive Advice for Agency & Client
  strategicAdvice.push({
    id: 'adv_deposit',
    type: 'Commercial Safeguard',
    title: 'Enforce the 40% Kickoff Deposit Gate',
    advice: 'Never deploy developers or initiate architectural implementation until the initial 40% deposit invoice has cleared into agency accounts.',
    impact: 'Completely eliminates uncompensated sprint zero expenditures and anchors client financial commitment.',
  });
  strategicAdvice.push({
    id: 'adv_ip',
    type: 'Legal Protection',
    title: 'Condition IP Transfer on Full Payment Receipt',
    advice: 'Ensure contract terms clearly state that copyright and source code ownership transfer exclusively upon receipt of 100% of agreed fees.',
    impact: 'Provides decisive legal leverage in the event of final milestone disputes or late payments.',
  });
  strategicAdvice.push({
    id: 'adv_deemed',
    type: 'Governance & Cash Flow',
    title: 'Institute a 5-Day Deemed-Accepted Review Window',
    advice: 'Specify that delivered milestones are deemed accepted and approved if the client does not provide written defect reports within five (5) business days.',
    impact: 'Prevents client review paralysis from holding project milestones and payment releases hostage.',
  });
  strategicAdvice.push({
    id: 'adv_scope_cr',
    type: 'Scope Control',
    title: 'Channel Scope Additions through DealForge Change Requests',
    advice: 'Whenever client stakeholders request features outside the agreed scope, submit an AI-classified Change Request rather than accommodating verbal tweaks.',
    impact: 'Protects agency margins and prevents gradual 15-25% scope leakage over the engagement lifecycle.',
  });

  // Overall status classification
  let overallStatus = 'INCOMPLETE';
  let overallLabel = 'High Risk / Incomplete';
  if (score >= 90) {
    overallStatus = 'EXCELLENT';
    overallLabel = 'Complete & Ready to Send';
  } else if (score >= 75) {
    overallStatus = 'GOOD';
    overallLabel = 'Strong, Minor Gaps';
  } else if (score >= 50) {
    overallStatus = 'NEEDS_IMPROVEMENT';
    overallLabel = 'Significant Gaps Detected';
  }

  const completeCount = categoryResults.filter(c => c.status === 'COMPLETE').length;
  const incompleteCount = categoryResults.filter(c => c.status === 'INCOMPLETE').length;
  const unclearCount = categoryResults.filter(c => c.status === 'UNCLEAR').length;
  const highRiskCount = categoryResults.filter(c => c.riskLevel === 'HIGH').length;

  return {
    score,
    overallStatus,
    overallLabel,
    isComplete: score >= 75,
    advisoryNotice: ADVISORY_NOTICE,
    analysisMethod: 'dealforge_heuristic_engine',
    timestamp: new Date().toISOString(),
    metrics: {
      totalCategories: categoryResults.length,
      completeCount,
      incompleteCount,
      unclearCount,
      highRiskCount,
      totalEarnedPoints: earnedPoints,
      totalApplicableWeight: safeTotalWeight,
    },
    categories: categoryResults,
    contradictions,
    risks,
    priorityActions,
    probingQuestions,
    recommendedQuestions: probingQuestions.map(q => q.question),
    strategicAdvice,
  };
}

/**
 * Optional Google Gemini API Integration
 */
async function callGemini(apiKey, proposal) {
  return new Promise((resolve, reject) => {
    const prompt = `You are DEALFORGE's Proposal Intelligence AI Engine.
Analyze this IT agency proposal across 15 mandatory commercial and legal categories:
1. project_overview (weight 7)
2. client_requirements (weight 7)
3. scope_of_work (weight 10)
4. deliverables (weight 10)
5. technical_requirements (weight 7)
6. project_timeline (weight 7)
7. pricing_breakdown (weight 8)
8. payment_terms (weight 8)
9. revision_policy (weight 6)
10. maintenance_support (weight 6)
11. ip_ownership (weight 6)
12. acceptance_criteria (weight 6)
13. client_responsibilities (weight 4)
14. cancellation_termination (weight 4)
15. data_privacy_security (weight 4)

Proposal Data:
${JSON.stringify(proposal, null, 2)}

Return strictly valid JSON conforming to this schema:
{
  "score": <number 0-100 calculated as (points earned/100)*100>,
  "overallStatus": "EXCELLENT"|"GOOD"|"NEEDS_IMPROVEMENT"|"INCOMPLETE",
  "overallLabel": "<string>",
  "isComplete": <boolean>,
  "categories": [
    {
      "id": "<category_id>",
      "name": "<Category Name>",
      "weight": <number>,
      "status": "COMPLETE"|"INCOMPLETE"|"UNCLEAR"|"NOT_APPLICABLE",
      "score": <number 0 to weight>,
      "explanation": "<detailed explanation>",
      "agencyPerspective": "<agency impact>",
      "clientPerspective": "<client impact>",
      "missingInformation": ["<string>"],
      "riskLevel": "HIGH"|"MEDIUM"|"LOW",
      "recommendedAction": "<actionable recommendation>",
      "suggestedPatch": {
        "fieldToUpdate": "terms"|"scope"|"deliverables"|"payment_milestones"|"timeline"|"description",
        "suggestedValue": "<concrete text or JSON to apply>",
        "actionLabel": "<button label>"
      }
    }
  ],
  "contradictions": [
    {
      "id": "<id>",
      "title": "<title>",
      "contradictoryStatements": ["<statement 1>", "<statement 2>"],
      "sectionsInvolved": ["<section a>", "<section b>"],
      "explanation": "<text>",
      "suggestedCorrection": "<text>"
    }
  ],
  "risks": [
    {
      "id": "<id>",
      "title": "<title>",
      "explanation": "<text>",
      "section": "<section>",
      "whyItMatters": "<text>",
      "recommendedAction": "<text>",
      "severity": "HIGH"|"MEDIUM"|"LOW"
    }
  ],
  "priorityActions": [
    {
      "id": "<id>",
      "title": "<title>",
      "category": "<category>",
      "riskLevel": "HIGH"|"MEDIUM"|"LOW",
      "recommendation": "<text>",
      "fieldToUpdate": "<field>",
      "suggestedValue": "<text>",
      "actionLabel": "<button label>"
    }
  ]
}`;

    const postData = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
    });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const req = https.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: 12000,
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          const rawText = parsed.candidates[0].content.parts[0].text;
          const result = JSON.parse(rawText);
          result.advisoryNotice = ADVISORY_NOTICE;
          result.analysisMethod = 'gemini-1.5-flash';
          result.timestamp = new Date().toISOString();

          // Calculate counts
          const completeCount = (result.categories || []).filter(c => c.status === 'COMPLETE').length;
          const incompleteCount = (result.categories || []).filter(c => c.status === 'INCOMPLETE').length;
          const unclearCount = (result.categories || []).filter(c => c.status === 'UNCLEAR').length;
          const highRiskCount = (result.categories || []).filter(c => c.riskLevel === 'HIGH').length;

          result.metrics = {
            totalCategories: (result.categories || []).length,
            completeCount,
            incompleteCount,
            unclearCount,
            highRiskCount,
            totalEarnedPoints: (result.categories || []).reduce((sum, c) => sum + (c.score || 0), 0),
            totalApplicableWeight: 100,
          };

          resolve(result);
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Gemini API timeout')); });
    req.write(postData);
    req.end();
  });
}

/**
 * Main analyzeProposal entrypoint
 */
async function analyzeProposal(proposal) {
  if (!proposal) {
    throw new Error('Proposal data is required for completeness analysis.');
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const geminiResult = await callGemini(apiKey, proposal);
      return geminiResult;
    } catch (err) {
      console.warn('[AI Completeness] Gemini API failed or timed out, falling back to rule-based engine:', err.message);
    }
  }

  // Fallback to deterministic semantic rule-based analyzer
  return analyzeRuleBased(proposal);
}

module.exports = {
  analyzeProposal,
  CATEGORY_DEFINITIONS,
  ADVISORY_NOTICE,
};
