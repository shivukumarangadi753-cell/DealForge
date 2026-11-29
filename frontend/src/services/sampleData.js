/**
 * DEALFORGE B2B Enterprise Sample & Fallback Dataset
 * Pre-populated realistic B2B dataset for zero-configuration testing.
 */

export const INITIAL_AGENCY = {
  id: 'agency-001',
  name: 'Apex Software Studio',
  tagline: 'Enterprise Cloud Architectures & High-Scale Systems',
  email: 'aarav@apexsoftware.io',
  website: 'https://apexsoftware.io',
  location: 'Bengaluru, India',
  size: '50-100 employees',
  foundedYear: '2019',
  description: 'Apex Software Studio is an ISO 27001-certified custom software engineering agency specializing in high-throughput cloud migrations, distributed architectures, and SOC 2-compliant web applications.',
  services: [
    'Cloud-Native Backend Engineering (Node.js, Go, Rust)',
    'Enterprise Frontend Architecture (React, TypeScript, Next.js)',
    'DevOps, Kubernetes & AWS Multi-Region Infrastructure',
    'AI & Data Pipeline Engineering (Python, PyTorch, Vector Search)',
    'Cybersecurity & Penetration Audit Retainers',
  ],
  technologies: [
    'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Go', 'Docker',
    'Kubernetes', 'AWS', 'Google Cloud', 'GraphQL', 'Redis', 'Terraform'
  ],
  caseStudies: [
    {
      id: 'cs-1',
      title: 'Global Fintech Transaction Ledger Migration',
      client: 'FinCorp Global',
      duration: '6 Months',
      technologies: ['Node.js', 'PostgreSQL', 'AWS Aurora', 'Kafka'],
      challenges: 'Legacy monolithic database experiencing deadlocks under 12,000 TPS payment spikes with 99.2% uptime SLA breaches.',
      solution: 'Re-architected ledger into event-sourced microservices with partitioned PostgreSQL clusters and idempotent transaction queues.',
      results: 'Zero downtime cutover, 18,000 TPS sustained peak throughput, 99.995% SLA achieved.',
    },
    {
      id: 'cs-2',
      title: 'Healthcare AI Medical Image Processing Pipeline',
      client: 'MedVance Diagnostics',
      duration: '4 Months',
      technologies: ['Python', 'FastAPI', 'Docker', 'AWS Lambda'],
      challenges: 'Radiology scans taking up to 45 minutes to process on on-premise hardware, stalling emergency diagnoses.',
      solution: 'Built serverless asynchronous image inference pipeline with automated DICOM anonymization and HIPAA-compliant audit trails.',
      results: 'Processing latency dropped to 42 seconds; compliant with HIPAA & SOC 2 Type II.',
    }
  ],
  certifications: [
    { name: 'ISO/IEC 27001:2022', organization: 'BSI Global', issueDate: '2023-04-15' },
    { name: 'AWS Advanced Consulting Partner', organization: 'Amazon Web Services', issueDate: '2022-11-10' },
    { name: 'SOC 2 Type II Compliance', organization: 'A-LIGN Security Auditors', issueDate: '2024-01-20' },
  ],
};

export const INITIAL_CLIENTS = [
  {
    id: 'client-001',
    name: 'Sarah Jenkins',
    company: 'FinCorp Global Technologies Ltd.',
    email: 'sarah@fincorp.io',
    phone: '+91 98765 43210',
    location: 'Mumbai, India',
  },
  {
    id: 'client-002',
    name: 'Vikram Singhania',
    company: 'Singhania Logistics & Supply',
    email: 'vikram@singhanialogistics.com',
    phone: '+91 98234 56789',
    location: 'Gurugram, India',
  }
];

export const REUSABLE_SERVICE_BLOCKS = [
  {
    id: 'sb-1',
    name: 'Discovery & Architectural Blueprint',
    category: 'Architecture',
    description: 'System design documents, entity relationship diagrams, non-functional requirement benchmarking, and technical threat modeling.',
    defaultPriceINR: 150000,
    estimatedWeeks: 2,
  },
  {
    id: 'sb-2',
    name: 'Cloud-Native REST & GraphQL APIs',
    category: 'Backend',
    description: 'Scalable service layer built with Node.js/Go, JWT RBAC security, comprehensive OpenAPI 3.0 docs, and automated unit tests.',
    defaultPriceINR: 320000,
    estimatedWeeks: 4,
  },
  {
    id: 'sb-3',
    name: 'Enterprise React & Tailwind Frontend',
    category: 'Frontend',
    description: 'High-performance responsive dashboard with strict accessibility, atomic components, and end-to-end user workflows.',
    defaultPriceINR: 280000,
    estimatedWeeks: 4,
  },
  {
    id: 'sb-4',
    name: 'Kubernetes CI/CD & Infrastructure as Code',
    category: 'DevOps',
    description: 'Terraform modules for AWS VPC, multi-AZ EKS cluster, automated GitHub Actions release pipelines, and Grafana monitoring.',
    defaultPriceINR: 210000,
    estimatedWeeks: 3,
  },
  {
    id: 'sb-5',
    name: 'Security Hardening & Penetration Testing',
    category: 'Security',
    description: 'OWASP Top 10 remediation, automated dependency CVE scanning, secrets management audit, and formal penetration report.',
    defaultPriceINR: 140000,
    estimatedWeeks: 2,
  }
];

export const INITIAL_PROPOSALS = [
  {
    id: 'prop-101',
    code: 'DF-2026-084',
    title: 'Enterprise Core Banking Ledger Modernization',
    clientName: 'FinCorp Global Technologies Ltd.',
    clientContact: 'Sarah Jenkins (VP of Engineering)',
    clientEmail: 'sarah@fincorp.io',
    status: 'accepted',
    totalValueINR: 960000,
    currency: 'INR',
    timeline: '12 Weeks (Q2 2026)',
    version: 2,
    updatedAt: '2026-05-18T10:30:00Z',
    description: 'Complete architecture review, microservice implementation, and database migration of the core ledger with strict zero data-loss guarantees and 99.99% uptime SLA.',
    requirements: [
      'Event-sourced transaction ledger processing 15,000 TPS',
      'Multi-AZ hot standby database replication with sub-second failover',
      'Automated reconciliation engine executing nightly balancing batches',
      'PCI-DSS and ISO 27001 compliant audit trail for all balance modifications',
    ],
    deliverables: [
      { name: 'System Architecture Document & Threat Model', week: 'Week 2', criteria: 'Signed off by FinCorp Security & CTO' },
      { name: 'Event-Sourced Ledger Core Service & APIs', week: 'Week 6', criteria: 'Passing 100% test coverage with automated mock load tests' },
      { name: 'Database Migration Scripts & Parallel Run Engine', week: 'Week 9', criteria: 'Zero data variance across 10,000,000 legacy records' },
      { name: 'Production Cutover & 30-Day Hypercare', week: 'Week 12', criteria: 'Sustained 99.99% availability during peak clearing windows' },
    ],
    milestones: [
      { name: 'Phase 1: Mobilization & Architecture Sign-off', percentage: 25, amountINR: 240000, condition: 'Upon agreement execution and initial architecture approval' },
      { name: 'Phase 2: Alpha Services & Integration Sandbox', percentage: 35, amountINR: 336000, condition: 'Upon delivery of ledger services into FinCorp staging environment' },
      { name: 'Phase 3: Migration Rehearsal & Security Audit', percentage: 25, amountINR: 240000, condition: 'Upon zero-variance data rehearsal and pentest clearance' },
      { name: 'Phase 4: Production Cutover & Final Sign-off', percentage: 15, amountINR: 144000, condition: 'Upon successful production deployment and 30-day stability acceptance' },
    ],
    terms: 'Payment terms are Net 15 days upon milestone verification. Scope modifications must be submitted via DEALFORGE Change Request workflow.',
    dealRoomId: 'dr-301',
    sha256Hash: '5f48a75d1e09e0c0e8284f67a40f6c06e9971416350d93da1e103ad0aed0e332',
    hashSealedAt: '2026-05-18T11:00:00Z',
  },
  {
    id: 'prop-102',
    code: 'DF-2026-092',
    title: 'Fleet Tracking & Real-Time Telematics Platform',
    clientName: 'Singhania Logistics & Supply',
    clientContact: 'Vikram Singhania (Managing Director)',
    clientEmail: 'vikram@singhanialogistics.com',
    status: 'sent',
    totalValueINR: 650000,
    currency: 'INR',
    timeline: '8 Weeks',
    version: 1,
    updatedAt: '2026-05-24T14:15:00Z',
    description: 'High-throughput IoT GPS ingestion engine, driver analytics dashboard, route optimization algorithms, and automated customer SMS tracking notifications.',
    requirements: [
      'Ingest GPS telemetry from 2,500 active freight trucks every 15 seconds',
      'Geofencing alert system triggering instantaneous delivery notifications',
      'Driver behavior analytics calculating fuel economy and speeding scores',
      'Mobile responsive fleet manager dashboard with sub-second map rendering',
    ],
    deliverables: [
      { name: 'Telemetry Ingestion Gateway (MQTT & WebSockets)', week: 'Week 3', criteria: 'Handles 10,000 pings/sec with < 50ms latency' },
      { name: 'Dispatch & Map Dashboard UI', week: 'Week 6', criteria: 'Live tracking of all active vehicles without browser stutter' },
      { name: 'Driver Analytics & Reporting Module', week: 'Week 8', criteria: 'Weekly automated PDF/Excel reports dispatched to management' },
    ],
    milestones: [
      { name: 'Initiation & Hardware Integration Tests', percentage: 30, amountINR: 195000, condition: 'Hardware GPS pings verified in staging' },
      { name: 'Core Dashboard & Map Services Delivery', percentage: 40, amountINR: 260000, condition: 'Fleet manager dashboard live with 100 test trucks' },
      { name: 'Full Fleet Rollout & Acceptance', percentage: 30, amountINR: 195000, condition: 'All 2,500 trucks reporting live telemetry' },
    ],
    terms: 'Milestone invoicing Net 20 days. Source code transferred under exclusive commercial license upon final payment settlement.',
    dealRoomId: 'dr-302',
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    hashSealedAt: '2026-05-24T14:45:00Z',
  },
  {
    id: 'prop-103',
    code: 'DF-2026-105',
    title: 'Customer Identity & Access Management (CIAM) Portal',
    clientName: 'FinCorp Global Technologies Ltd.',
    clientContact: 'Sarah Jenkins',
    clientEmail: 'sarah@fincorp.io',
    status: 'draft',
    totalValueINR: 420000,
    currency: 'INR',
    timeline: '6 Weeks',
    version: 1,
    updatedAt: '2026-05-28T09:00:00Z',
    description: 'OAuth 2.0 / OpenID Connect single sign-on solution with WebAuthn biometrics, multi-factor authentication, and self-service account management.',
    requirements: [
      'SSO federation with Google, Microsoft, and custom SAML identity providers',
      'FIDO2 / WebAuthn passkey authentication support',
      'Admin security console with real-time session revocation controls',
    ],
    deliverables: [
      { name: 'CIAM Auth Service & Token Issuer', week: 'Week 3', criteria: 'Passes security verification suite' },
      { name: 'Self-Service Customer Profile & Security Center', week: 'Week 6', criteria: 'Tested across desktop and mobile browsers' },
    ],
    milestones: [
      { name: 'Initial Deposit & Architecture Sign-off', percentage: 40, amountINR: 168000, condition: 'Upon agreement execution' },
      { name: 'Auth Server & SSO Integration Delivery', percentage: 40, amountINR: 168000, condition: 'Upon sandbox demonstration' },
      { name: 'Production Launch & Handover', percentage: 20, amountINR: 84000, condition: 'Upon live launch' },
    ],
    terms: 'Standard DEALFORGE professional terms.',
  }
];

export const INITIAL_DEAL_ROOMS = [
  {
    id: 'dr-301',
    name: 'Deal Room: FinCorp Global — Core Banking Modernization',
    proposalId: 'prop-101',
    proposalCode: 'DF-2026-084',
    status: 'active',
    contractValueINR: 960000,
    clientName: 'FinCorp Global Technologies Ltd.',
    clientContact: 'Sarah Jenkins',
    agencyName: 'Apex Software Studio',
    createdAt: '2026-05-18T11:00:00Z',
    documents: [
      {
        id: 'doc-1',
        title: 'Master_Services_Agreement_FinCorp_Signed.pdf',
        type: 'contract',
        size: '1.4 MB',
        uploadedBy: 'Aarav Mehta (Apex)',
        sha256Hash: '5f48a75d1e09e0c0e8284f67a40f6c06e9971416350d93da1e103ad0aed0e332',
        uploadedAt: '2026-05-18T11:15:00Z',
        visibility: 'both',
      },
      {
        id: 'doc-2',
        title: 'System_Architecture_V2_Security_Clearance.pdf',
        type: 'specification',
        size: '4.8 MB',
        uploadedBy: 'Sarah Jenkins (FinCorp)',
        sha256Hash: '38a9d18e47452d9a30b561c28c6fb90234a981c20182479e0a1492b45129cc63',
        uploadedAt: '2026-05-19T09:30:00Z',
        visibility: 'both',
      },
      {
        id: 'doc-3',
        title: 'Internal_Agency_Cost_Allocation_Sheet.xlsx',
        type: 'internal',
        size: '220 KB',
        uploadedBy: 'Aarav Mehta (Apex)',
        sha256Hash: '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
        uploadedAt: '2026-05-19T14:00:00Z',
        visibility: 'agency_only',
      }
    ],
    comments: [
      {
        id: 'comm-1',
        author: 'Sarah Jenkins',
        role: 'Client',
        message: 'The MSA has been reviewed by our legal counsel. We authorized the agreement via 6-digit OTP verification. Looking forward to kick-off next Tuesday.',
        timestamp: '2026-05-18T11:30:00Z',
      },
      {
        id: 'comm-2',
        author: 'Aarav Mehta',
        role: 'Agency',
        message: 'Thank you Sarah! Cryptographic SHA-256 seal confirmed and recorded into the project ledger. Team sprint 1 begins on Monday morning.',
        timestamp: '2026-05-18T11:45:00Z',
      }
    ],
    activityTimeline: [
      { id: 'act-1', event: 'Agreement Authorized via OTP', user: 'Sarah Jenkins', time: '2026-05-18 11:28 AM' },
      { id: 'act-2', event: 'Contract SHA-256 Hash Sealed', user: 'System Cryptography', time: '2026-05-18 11:00 AM' },
      { id: 'act-3', event: 'Proposal Accepted by FinCorp Global', user: 'Sarah Jenkins', time: '2026-05-18 10:55 AM' },
      { id: 'act-4', event: 'Deal Room Provisioned', user: 'System', time: '2026-05-18 10:55 AM' },
    ]
  },
  {
    id: 'dr-302',
    name: 'Deal Room: Singhania Logistics — Fleet Telematics',
    proposalId: 'prop-102',
    proposalCode: 'DF-2026-092',
    status: 'negotiation',
    contractValueINR: 650000,
    clientName: 'Singhania Logistics & Supply',
    clientContact: 'Vikram Singhania',
    agencyName: 'Apex Software Studio',
    createdAt: '2026-05-24T14:30:00Z',
    documents: [
      {
        id: 'doc-201',
        title: 'Draft_Proposal_DF_2026_092.pdf',
        type: 'contract',
        size: '1.1 MB',
        uploadedBy: 'Aarav Mehta (Apex)',
        sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        uploadedAt: '2026-05-24T14:45:00Z',
        visibility: 'both',
      }
    ],
    comments: [
      {
        id: 'comm-201',
        author: 'Vikram Singhania',
        role: 'Client',
        message: 'Reviewing the milestone payment breakdown with our CFO today. Can we include automated SMS alerts for consignees under the base scope?',
        timestamp: '2026-05-25T10:15:00Z',
      }
    ],
    activityTimeline: [
      { id: 'act-201', event: 'Change Request #CR-04 Submitted', user: 'Vikram Singhania', time: '2026-05-25 10:20 AM' },
      { id: 'act-202', event: 'Commercial Proposal Dispatched', user: 'Aarav Mehta', time: '2026-05-24 02:45 PM' },
    ]
  }
];

export const INITIAL_CHANGE_REQUESTS = [
  {
    id: 'cr-401',
    code: 'CR-001',
    proposalId: 'prop-101',
    proposalTitle: 'Enterprise Core Banking Ledger Modernization',
    clientName: 'FinCorp Global',
    submittedBy: 'Sarah Jenkins',
    requirementText: 'We need to support real-time SWIFT MT103 and ISO 20022 message parsing with automated sanction list screening before writing transactions to the ledger.',
    submittedAt: '2026-05-20T14:10:00Z',
    status: 'pending_agency',
    classification: 'additional_scope', // 'additional_scope' | 'already_included' | 'unclear'
    confidenceScore: 94,
    aiReasoning: 'Baseline approved scope covers internal event-sourced transaction ledgers and reconciliation. Parsing external SWIFT protocol messages and integrating third-party sanctions screening APIs represents an external protocol expansion not documented in Deliverables #1 through #4.',
    suggestedImpact: {
      budgetAddINR: 180000,
      timelineAddWeeks: 2,
    },
    agencyDecision: 'pending', // 'pending' | 'accepted' | 'declined' | 'clarified'
    agencyNotes: '',
  },
  {
    id: 'cr-402',
    code: 'CR-002',
    proposalId: 'prop-101',
    proposalTitle: 'Enterprise Core Banking Ledger Modernization',
    clientName: 'FinCorp Global',
    submittedBy: 'Sarah Jenkins',
    requirementText: 'Provide multi-AZ hot standby database replication with automatic failover in the AWS Mumbai region.',
    submittedAt: '2026-05-21T11:00:00Z',
    status: 'resolved',
    classification: 'already_included',
    confidenceScore: 98,
    aiReasoning: 'Directly specified in Requirement #2: "Multi-AZ hot standby database replication with sub-second failover". Covered within Phase 1 architectural budget.',
    suggestedImpact: {
      budgetAddINR: 0,
      timelineAddWeeks: 0,
    },
    agencyDecision: 'accepted',
    agencyNotes: 'Confirmed. This is part of the existing Phase 1 architecture deliverable at zero extra charge.',
  },
  {
    id: 'cr-403',
    code: 'CR-003',
    proposalId: 'prop-102',
    proposalTitle: 'Fleet Tracking & Real-Time Telematics Platform',
    clientName: 'Singhania Logistics',
    submittedBy: 'Vikram Singhania',
    requirementText: 'Add automated consignee SMS alerts via Twilio whenever a freight truck is 15 minutes away from destination.',
    submittedAt: '2026-05-25T10:20:00Z',
    status: 'pending_agency',
    classification: 'additional_scope',
    confidenceScore: 89,
    aiReasoning: 'Baseline scope specifies customer tracking notifications and geofencing alerts, but does not include integration with dedicated third-party SMS carrier gateways or per-SMS cost telemetry accounting.',
    suggestedImpact: {
      budgetAddINR: 65000,
      timelineAddWeeks: 1,
    },
    agencyDecision: 'pending',
    agencyNotes: '',
  }
];

export const INITIAL_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    badge: null,
    priceMonthlyINR: 0,
    priceYearlyINR: 0,
    description: 'Essential toolkit for boutique software consultants and independent delivery leads.',
    features: [
      'Up to 3 active proposals',
      '1 active Digital Deal Room',
      '5 Completeness Checks / month',
      'Basic SHA-256 hash generation',
      '1 agency team seat',
    ],
    lockedFeatures: [
      'Intelligent Change Request Detector',
      'Multi-seat RBAC document controls',
      'Unlimited client portal invitations',
      'Enterprise SSO & custom domain',
    ],
    ctaText: 'Get started',
    highlighted: false,
  },
  {
    id: 'professional',
    name: 'Professional',
    badge: 'Most popular',
    priceMonthlyINR: 799,
    priceYearlyINR: 639, // 20% discount
    description: 'Engineered for scaling digital agencies delivering high-value enterprise contracts.',
    features: [
      'Up to 25 active proposals',
      '10 active Digital Deal Rooms',
      '50 Completeness Checks / month',
      'Full SHA-256 sealing & verification',
      'Change Request Detector (40 / mo)',
      'Up to 5 agency team seats',
      'Custom company branding & domain',
    ],
    lockedFeatures: [
      'Unlimited team seats & client portals',
      'Enterprise SSO & audit log export',
    ],
    ctaText: 'Start Professional',
    highlighted: true,
  },
  {
    id: 'business',
    name: 'Business',
    badge: null,
    priceMonthlyINR: 2499,
    priceYearlyINR: 1999, // 20% discount
    description: 'Comprehensive agreement governance for mid-market IT service providers.',
    features: [
      'Unlimited active proposals',
      'Unlimited Digital Deal Rooms',
      'Unlimited Completeness Checks',
      'SHA-256 version ledger & verification',
      'Unlimited Change Request Detection',
      'Unlimited seats with granular RBAC',
      'Priority live phone & Slack support',
    ],
    lockedFeatures: [
      'Dedicated tenant & on-premise SLA',
    ],
    ctaText: 'Select Business',
    highlighted: false,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    badge: 'Custom SLA',
    priceMonthlyINR: null, // Custom
    priceYearlyINR: null,
    description: 'Bespoke deployments for global systems integrators and enterprise consultancies.',
    features: [
      'Everything in Business included',
      'Dedicated tenant & custom domain',
      'SAML 2.0 / SSO & SCIM provisioning',
      'Custom ERP & legal DMS integrations',
      'Dedicated solutions onboarding & SLA',
      'Annual SOC 2 audit assurance pack',
    ],
    lockedFeatures: [],
    ctaText: 'Contact Sales',
    highlighted: false,
    isDarkCard: true,
  }
];
