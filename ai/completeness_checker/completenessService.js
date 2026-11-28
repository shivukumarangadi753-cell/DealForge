/**
 * DEALFORGE AI - Requirement Completeness Checker
 * Evaluates proposal structure, scope, deliverables, pricing, milestones,
 * terms, and SLA against 12 critical commercial dimensions.
 *
 * Supports Google Gemini API if GEMINI_API_KEY is configured.
 * Provides a robust, deterministic semantic heuristic analyzer if API key is not set.
 * Returns structured JSON.
 *
 * NOTICE: The completeness score is advisory and does not constitute a legal certification.
 */

const https = require('https');

const ADVISORY_NOTICE = 'The completeness score is advisory and does not constitute a legal certification or guarantee of project delivery.';

const CATEGORIES = [
  { id: 'project_description', name: 'Project Overview & Description', weight: 8 },
  { id: 'business_objectives', name: 'Business Objectives & Outcomes', weight: 8 },
  { id: 'scope_of_work', name: 'Scope of Work & Technical Responsibilities', weight: 12 },
  { id: 'deliverables', name: 'Defined Deliverables & Work Breakdown', weight: 12 },
  { id: 'technical_requirements', name: 'Technical Stack & System Requirements', weight: 8 },
  { id: 'pricing', name: 'Commercial Pricing & Total Investment', weight: 10 },
  { id: 'payment_milestones', name: 'Payment Milestones & Percentages', weight: 10 },
  { id: 'timeline', name: 'Project Timeline & Delivery Schedule', weight: 8 },
  { id: 'revision_limits', name: 'Revision Policy & Change Boundaries', weight: 6 },
  { id: 'maintenance_support', name: 'Post-Launch Maintenance & Support SLA', weight: 6 },
  { id: 'ip_ownership', name: 'Intellectual Property & Code Ownership', weight: 6 },
  { id: 'acceptance_criteria', name: 'Client Acceptance Criteria & UAT Terms', weight: 6 }
];

/**
 * Perform rule-based deterministic semantic analysis of proposal
 */
function analyzeRuleBased(proposal) {
  const title = (proposal.project_title || proposal.projectTitle || '').trim();
  const desc = (proposal.description || '').trim();
  const scope = (proposal.scope || '').trim();
  const terms = (proposal.terms || '').trim();
  const timeline = (proposal.timeline || '').trim();
  const price = Number(proposal.price || 0);

  let deliverables = [];
  if (Array.isArray(proposal.deliverables)) {
    deliverables = proposal.deliverables;
  } else if (typeof proposal.deliverables === 'string') {
    try { deliverables = JSON.parse(proposal.deliverables); } catch (e) { deliverables = []; }
  }

  let milestones = [];
  if (Array.isArray(proposal.payment_milestones || proposal.paymentMilestones)) {
    milestones = proposal.payment_milestones || proposal.paymentMilestones;
  } else if (typeof (proposal.payment_milestones || proposal.paymentMilestones) === 'string') {
    try { milestones = JSON.parse(proposal.payment_milestones || proposal.paymentMilestones); } catch (e) { milestones = []; }
  }

  const combinedText = `${title} ${desc} ${scope} ${terms} ${timeline}`.toLowerCase();

  const categoryResults = [];
  const missingInfo = [];
  const risks = [];
  const improvements = [];
  const recommendedQuestions = [];

  let earnedScore = 0;

  // 1. Project Description
  const descWords = desc.split(/\s+/).filter(Boolean).length;
  if (descWords >= 30) {
    categoryResults.push({ id: 'project_description', name: 'Project Overview & Description', status: 'Complete', score: 8, feedback: 'Comprehensive project description and background provided.' });
    earnedScore += 8;
  } else if (descWords >= 10) {
    categoryResults.push({ id: 'project_description', name: 'Project Overview & Description', status: 'Needs Detail', score: 5, feedback: 'Project description is brief. Elaborate on problem statement and background.' });
    earnedScore += 5;
    improvements.push('Expand the project overview to detail the core business problem being resolved.');
  } else {
    categoryResults.push({ id: 'project_description', name: 'Project Overview & Description', status: 'Missing', score: 0, feedback: 'Project description is too short or missing.' });
    missingInfo.push('Comprehensive project description and business context.');
    risks.push('Ambiguous project intent can lead to client misalignment during kickoff.');
  }

  // 2. Business Objectives
  const hasObjectives = /objective|goal|roi|target|kpi|outcome|revenue|metric/i.test(combinedText);
  if (hasObjectives && descWords >= 20) {
    categoryResults.push({ id: 'business_objectives', name: 'Business Objectives & Outcomes', status: 'Complete', score: 8, feedback: 'Clear business objectives and target outcomes documented.' });
    earnedScore += 8;
  } else {
    categoryResults.push({ id: 'business_objectives', name: 'Business Objectives & Outcomes', status: 'Incomplete', score: 3, feedback: 'Lacks explicit measurable business goals or target KPIs.' });
    earnedScore += 3;
    improvements.push('Define 2-3 measurable success metrics (e.g. 50% faster checkout, 99.9% uptime).');
    recommendedQuestions.push('What specific business KPIs will the client use to judge project success?');
  }

  // 3. Scope of Work
  const scopeWords = scope.split(/\s+/).filter(Boolean).length;
  const mentionsExclusions = /exclude|out of scope|exclusion|not included|does not cover/i.test(combinedText);
  if (scopeWords >= 40 && mentionsExclusions) {
    categoryResults.push({ id: 'scope_of_work', name: 'Scope of Work & Technical Responsibilities', status: 'Complete', score: 12, feedback: 'Detailed scope boundaries and explicit exclusions specified.' });
    earnedScore += 12;
  } else if (scopeWords >= 20) {
    categoryResults.push({ id: 'scope_of_work', name: 'Scope of Work & Technical Responsibilities', status: 'Needs Detail', score: 8, feedback: 'Scope outline present, but explicit exclusions/out-of-scope boundaries are missing.' });
    earnedScore += 8;
    improvements.push('Add an explicit "Out of Scope / Exclusions" section to safeguard against scope creep.');
    risks.push('Without explicit exclusions, clients may assume third-party licenses, data migration, or mobile apps are included.');
  } else {
    categoryResults.push({ id: 'scope_of_work', name: 'Scope of Work & Technical Responsibilities', status: 'Missing', score: 2, feedback: 'Scope of work is superficial or missing.' });
    earnedScore += 2;
    missingInfo.push('Detailed technical scope breakdown and architectural responsibilities.');
    risks.push('Undefined scope is the #1 cause of agency disputes and unpaid revisions.');
  }

  // 4. Deliverables
  if (deliverables.length >= 3) {
    categoryResults.push({ id: 'deliverables', name: 'Defined Deliverables & Work Breakdown', status: 'Complete', score: 12, feedback: `${deliverables.length} concrete deliverables identified.` });
    earnedScore += 12;
  } else if (deliverables.length >= 1) {
    categoryResults.push({ id: 'deliverables', name: 'Defined Deliverables & Work Breakdown', status: 'Needs Detail', score: 6, feedback: `Only ${deliverables.length} deliverable(s) defined. Break project into granular milestone items.` });
    earnedScore += 6;
    improvements.push('Break down large milestones into 3-5 verifiable deliverables (e.g. Architecture Spec, MVP, Production Deployment).');
  } else {
    categoryResults.push({ id: 'deliverables', name: 'Defined Deliverables & Work Breakdown', status: 'Missing', score: 0, feedback: 'No discrete deliverables listed.' });
    missingInfo.push('Itemized project deliverables with tangible outputs.');
    risks.push('Client cannot evaluate progress without tangible deliverable checkpoints.');
  }

  // 5. Technical Requirements
  const hasTech = /database|postgres|sql|api|react|node|cloud|aws|docker|security|backend|frontend|framework/i.test(combinedText);
  if (hasTech) {
    categoryResults.push({ id: 'technical_requirements', name: 'Technical Stack & System Requirements', status: 'Complete', score: 8, feedback: 'Target technical stack and architecture technologies are specified.' });
    earnedScore += 8;
  } else {
    categoryResults.push({ id: 'technical_requirements', name: 'Technical Stack & System Requirements', status: 'Incomplete', score: 2, feedback: 'Technical stack, hosting requirements, or dependencies not mentioned.' });
    earnedScore += 2;
    missingInfo.push('Technology stack, minimum hosting infrastructure, and system dependencies.');
    recommendedQuestions.push('Does the client have existing cloud hosting accounts (AWS/GCP/Azure) or preferred technology guidelines?');
  }

  // 6. Pricing
  if (price > 0) {
    categoryResults.push({ id: 'pricing', name: 'Commercial Pricing & Total Investment', status: 'Complete', score: 10, feedback: `Commercial fee specified: $${price.toLocaleString()}` });
    earnedScore += 10;
  } else {
    categoryResults.push({ id: 'pricing', name: 'Commercial Pricing & Total Investment', status: 'Missing', score: 0, feedback: 'Total project price is zero or not specified.' });
    missingInfo.push('Commercial price and currency terms.');
  }

  // 7. Payment Milestones
  const totalPercentage = milestones.reduce((sum, m) => sum + Number(m.percentage || 0), 0);
  if (milestones.length >= 2 && Math.abs(totalPercentage - 100) <= 1) {
    categoryResults.push({ id: 'payment_milestones', name: 'Payment Milestones & Percentages', status: 'Complete', score: 10, feedback: `${milestones.length} milestones totaling 100% of project investment.` });
    earnedScore += 10;
  } else if (milestones.length >= 1) {
    categoryResults.push({ id: 'payment_milestones', name: 'Payment Milestones & Percentages', status: 'Needs Detail', score: 5, feedback: `Milestones sum to ${totalPercentage}% (must total 100%).` });
    earnedScore += 5;
    improvements.push('Ensure payment milestone percentages sum exactly to 100% across kickoff, progress, and handover.');
    risks.push('Imbalanced milestone schedules can leave agency cash-flow exposed before final sign-off.');
  } else {
    categoryResults.push({ id: 'payment_milestones', name: 'Payment Milestones & Percentages', status: 'Missing', score: 0, feedback: 'No structured payment milestones defined.' });
    missingInfo.push('Phased payment milestones (e.g. 40% kickoff deposit, 30% alpha/MVP, 30% final sign-off).');
  }

  // 8. Timeline
  const timelineWords = timeline.split(/\s+/).filter(Boolean).length;
  if (timelineWords >= 2) {
    categoryResults.push({ id: 'timeline', name: 'Project Timeline & Delivery Schedule', status: 'Complete', score: 8, feedback: `Delivery timeline defined: "${timeline}".` });
    earnedScore += 8;
  } else {
    categoryResults.push({ id: 'timeline', name: 'Project Timeline & Delivery Schedule', status: 'Missing', score: 0, feedback: 'Delivery schedule or timeline duration is missing.' });
    missingInfo.push('Target delivery timeline, start date, and estimated completion duration.');
  }

  // 9. Revision Limits
  const hasRevisions = /revision|round|review cycle|feedback window/i.test(terms);
  if (hasRevisions) {
    categoryResults.push({ id: 'revision_limits', name: 'Revision Policy & Change Boundaries', status: 'Complete', score: 6, feedback: 'Revision policy and review boundaries specified.' });
    earnedScore += 6;
  } else {
    categoryResults.push({ id: 'revision_limits', name: 'Revision Policy & Change Boundaries', status: 'Incomplete', score: 1, feedback: 'No clear limit on design/code revisions in terms.' });
    earnedScore += 1;
    missingInfo.push('Specific limit on revisions (e.g., "Includes 2 rounds of client revisions; additional rounds billed hourly").');
    risks.push('Without a revision limit, clients may request infinite minor tweaks without agreeing to completion.');
  }

  // 10. Maintenance & Support
  const hasMaintenance = /maintenance|warranty|bug fix|support|sla|post-launch/i.test(terms);
  if (hasMaintenance) {
    categoryResults.push({ id: 'maintenance_support', name: 'Post-Launch Maintenance & Support SLA', status: 'Complete', score: 6, feedback: 'Warranty period or post-launch maintenance terms included.' });
    earnedScore += 6;
  } else {
    categoryResults.push({ id: 'maintenance_support', name: 'Post-Launch Maintenance & Support SLA', status: 'Incomplete', score: 1, feedback: 'Lacks post-launch warranty or maintenance coverage details.' });
    earnedScore += 1;
    improvements.push('Define a 30-day post-launch warranty period for critical bug fixes, with ongoing support on a monthly retainer.');
    recommendedQuestions.push('Will the client require ongoing 24/7 SLA maintenance after the initial warranty expires?');
  }

  // 11. IP Ownership
  const hasIp = /intellectual property|ip ownership|source code|copyright|transfer of rights/i.test(terms);
  if (hasIp) {
    categoryResults.push({ id: 'ip_ownership', name: 'Intellectual Property & Code Ownership', status: 'Complete', score: 6, feedback: 'Intellectual property and source code ownership terms are stated.' });
    earnedScore += 6;
  } else {
    categoryResults.push({ id: 'ip_ownership', name: 'Intellectual Property & Code Ownership', status: 'Missing', score: 0, feedback: 'No intellectual property or source code ownership clause found in terms.' });
    missingInfo.push('Clear intellectual property transfer clause (e.g., "IP transfers to client upon receipt of 100% payment").');
    risks.push('Ambiguous IP terms can freeze code repositories or create disputes regarding proprietary agency starter kits.');
  }

  // 12. Acceptance Criteria
  const hasAcceptance = deliverables.some(d => d.acceptanceCriteria && d.acceptanceCriteria.length > 5) || /acceptance|uat|sign-off|approval criteria/i.test(terms);
  if (hasAcceptance) {
    categoryResults.push({ id: 'acceptance_criteria', name: 'Client Acceptance Criteria & UAT Terms', status: 'Complete', score: 6, feedback: 'Specific acceptance criteria and UAT approval conditions defined.' });
    earnedScore += 6;
  } else {
    categoryResults.push({ id: 'acceptance_criteria', name: 'Client Acceptance Criteria & UAT Terms', status: 'Incomplete', score: 1, feedback: 'Deliverables lack objective test/approval conditions.' });
    earnedScore += 1;
    improvements.push('Add explicit pass/fail acceptance criteria for each deliverable (e.g. "99.5% test suite pass, client sign-off within 5 business days").');
    recommendedQuestions.push('Who on the client side has final signing authority for User Acceptance Testing (UAT)?');
  }

  const finalScore = Math.min(100, Math.max(0, earnedScore));

  return {
    score: finalScore,
    isComplete: finalScore >= 80,
    advisoryNotice: ADVISORY_NOTICE,
    categories: categoryResults,
    missingInformation: missingInfo,
    risks,
    suggestedImprovements: improvements,
    recommendedQuestions,
    engine: 'dealforge_heuristic_engine',
  };
}

/**
 * Optional Gemini API integration
 */
async function callGemini(apiKey, proposal) {
  return new Promise((resolve, reject) => {
    const prompt = `You are the DEALFORGE B2B SaaS Proposal Completeness AI Auditor.
Analyze this IT agency proposal across 12 criteria:
1. project_description
2. business_objectives
3. scope_of_work
4. deliverables
5. technical_requirements
6. pricing
7. payment_milestones
8. timeline
9. revision_limits
10. maintenance_support
11. ip_ownership
12. acceptance_criteria

Proposal:
${JSON.stringify(proposal, null, 2)}

Return strictly valid JSON with this schema:
{
  "score": <0-100>,
  "isComplete": <boolean>,
  "categories": [
    { "id": "<id>", "name": "<name>", "status": "Complete"|"Needs Detail"|"Missing", "score": <number>, "feedback": "<text>" }
  ],
  "missingInformation": ["<string>"],
  "risks": ["<string>"],
  "suggestedImprovements": ["<string>"],
  "recommendedQuestions": ["<string>"]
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
      timeout: 10000,
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          const rawText = parsed.candidates[0].content.parts[0].text;
          const result = JSON.parse(rawText);
          result.advisoryNotice = ADVISORY_NOTICE;
          result.engine = 'gemini-1.5-flash';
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
  CATEGORIES,
  ADVISORY_NOTICE,
};
