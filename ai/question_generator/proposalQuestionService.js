/**
 * DEALFORGE AI - Proposal Discovery & Probing Question Generator
 * Analyzes project descriptions and proposal requests to generate intelligent,
 * domain-specific clarifying questions for clients before finalizing proposals.
 *
 * Trained to uncover hidden scope, infrastructure constraints, compliance requirements,
 * integration risks, and acceptance criteria.
 *
 * Supports Google Gemini API if GEMINI_API_KEY is configured,
 * with an advanced semantic heuristic reasoning engine fallback.
 */

const https = require('https');

const DOMAIN_PATTERNS = [
  {
    category: 'E-Commerce & Billing',
    pattern: /e-?commerce|shop|store|checkout|cart|product|catalog|stripe|payment|billing|invoice|subscription/i,
    questions: [
      {
        question: 'Which specific payment gateways and currencies must be supported at launch (e.g. Stripe, Razorpay, PayPal, multi-currency)?',
        category: 'Integrations & Payments',
        priority: 'Critical',
        rationale: 'Payment gateways have distinct regulatory, webhook, and fee structures that directly dictate backend architecture.'
      },
      {
        question: 'How will tax calculation, discounts, and regional shipping rates be managed (e.g., automated via Avalara/TaxJar or flat rate)?',
        category: 'Commercial Logic',
        priority: 'High',
        rationale: 'Automated tax and regional shipping rules require specialized external API integrations.'
      },
      {
        question: 'Does existing product catalog and customer order data need to be migrated from an older system?',
        category: 'Data Migration',
        priority: 'High',
        rationale: 'Historical data cleansing and ETL migration can consume 20-30% of total project timeline if unbudgeted.'
      }
    ]
  },
  {
    category: 'Authentication & Access Control',
    pattern: /login|auth|user|role|permission|admin|portal|account|sso|oauth/i,
    questions: [
      {
        question: 'What user roles and permission tiers are required (e.g. Super Admin, Agency Member, Client Viewer)?',
        category: 'Access Control',
        priority: 'Critical',
        rationale: 'Granular Role-Based Access Control (RBAC) requires distinct schema permissions and middleware guards.'
      },
      {
        question: 'Is Single Sign-On (SSO) via enterprise identity providers (Google Workspace, Microsoft Entra/Azure AD, Okta) needed?',
        category: 'Security & Auth',
        priority: 'Medium',
        rationale: 'Enterprise SAML/OIDC SSO requires dedicated certificate management and custom tenant routing.'
      }
    ]
  },
  {
    category: 'Healthcare & Sensitive Data',
    pattern: /health|patient|medical|clinic|doctor|hipaa|telehealth|prescription|ehr|emr/i,
    questions: [
      {
        question: 'Is full HIPAA / GDPR compliance certification required, including Business Associate Agreements (BAAs)?',
        category: 'Compliance & Legal',
        priority: 'Critical',
        rationale: 'HIPAA mandates end-to-end audit logging, dedicated VPC encryption, and specialized signed BAAs with all cloud providers.'
      },
      {
        question: 'Does the application need direct HL7/FHIR integration with existing hospital Electronic Health Record (EHR) systems?',
        category: 'Integrations',
        priority: 'Critical',
        rationale: 'Legacy EHR integrations require standardized FHIR adapters and rigorous third-party sandbox certification.'
      }
    ]
  },
  {
    category: 'Fintech & Financial Systems',
    pattern: /fintech|ledger|bank|wallet|transaction|kyc|crypto|trading|loan|credit/i,
    questions: [
      {
        question: 'What are the required transactional throughput (TPS) and latency limits for ledger operations?',
        category: 'Performance & Scale',
        priority: 'Critical',
        rationale: 'Double-entry accounting ledgers require ACID transactional guarantees and idempotency keys to avoid double-spend.'
      },
      {
        question: 'Which KYC/AML verification provider will be integrated (e.g. Plaid, Persona, Jumio)?',
        category: 'Security & Compliance',
        priority: 'High',
        rationale: 'Identity verification workflows introduce asynchronous verification webhooks and compliance data retention rules.'
      }
    ]
  },
  {
    category: 'AI & Machine Learning',
    pattern: /ai|ml|chatgpt|openai|gemini|llm|bot|recommendation|predict|vector/i,
    questions: [
      {
        question: 'Who provides and funds the LLM API accounts, and what is the monthly inference token budget limit?',
        category: 'Infrastructure & Cost',
        priority: 'Critical',
        rationale: 'Token usage costs and API rate-limiting must be isolated from the development fee to prevent operational cost overruns.'
      },
      {
        question: 'Is Retrieval-Augmented Generation (RAG) over private client proprietary documents required?',
        category: 'Architecture',
        priority: 'High',
        rationale: 'RAG pipelines require dedicated vector database indexing (e.g. pgvector, Pinecone) and document parsing pipelines.'
      }
    ]
  },
  {
    category: 'Cloud Infrastructure & DevOps',
    pattern: /cloud|aws|azure|gcp|docker|kubernetes|scale|hosting|devops|serverless/i,
    questions: [
      {
        question: 'Does the client have an existing cloud infrastructure account (AWS/GCP/Azure) or should the agency provision a new environment?',
        category: 'Infrastructure',
        priority: 'High',
        rationale: 'Dictates CI/CD access delegation, Terraform state ownership, and monthly hosting billing responsibility.'
      },
      {
        question: 'What is the required system uptime SLA (e.g. 99.5% vs 99.99%) and disaster recovery target (RTO/RPO)?',
        category: 'SLA & Reliability',
        priority: 'Medium',
        rationale: 'High-availability multi-region failover dramatically increases DevOps complexity and infrastructure spend.'
      }
    ]
  },
  {
    category: 'Mobile & Multi-Platform',
    pattern: /mobile|app|ios|android|responsive|flutter|react native|tablet/i,
    questions: [
      {
        question: 'Is a progressive mobile web app (PWA) sufficient, or are native App Store and Google Play submissions required?',
        category: 'Platform Scope',
        priority: 'Critical',
        rationale: 'Native store submissions require Apple Developer enrollments, app review lead times, and native device API testing.'
      }
    ]
  }
];

const BASE_QUESTIONS = [
  {
    question: 'What is the target hard deadline for production launch, and are there external marketing or event dependencies?',
    category: 'Timeline & Delivery',
    priority: 'Critical',
    rationale: 'Helps determine if phased milestone deliveries or scope trimming is needed to meet critical launch windows.'
  },
  {
    question: 'Who on the client side has final decision-making and signing authority for deliverable UAT milestones?',
    category: 'Governance & Sign-off',
    priority: 'High',
    rationale: 'Identifies review bottlenecks early and ensures clear contractual acceptance checkpoints.'
  },
  {
    question: 'What are the peak concurrent active users and expected data growth volume over the next 12 months?',
    category: 'Target Scale',
    priority: 'Medium',
    rationale: 'Informs database connection pooling, caching layers (Redis), and minimum server sizing.'
  },
  {
    question: 'Will ongoing 24/7 post-launch maintenance and SLA support be required after the initial warranty period expires?',
    category: 'Post-Launch Support',
    priority: 'Medium',
    rationale: 'Positions a recurring monthly maintenance retainer alongside the project build fee.'
  }
];

/**
 * Heuristic semantic question generator
 */
function generateQuestionsRuleBased(description, projectTitle = '') {
  const fullText = `${projectTitle} ${description}`.trim();
  const matchedQuestions = [];
  const detectedDomains = [];

  for (const domain of DOMAIN_PATTERNS) {
    if (domain.pattern.test(fullText)) {
      detectedDomains.push(domain.category);
      matchedQuestions.push(...domain.questions);
    }
  }

  // Combine with foundational questions
  const allQuestions = [...matchedQuestions, ...BASE_QUESTIONS];

  // Deduplicate questions by question text
  const unique = [];
  const seen = new Set();
  for (const q of allQuestions) {
    if (!seen.has(q.question)) {
      seen.add(q.question);
      unique.push(q);
    }
  }

  // Limit to top 6-8 most relevant questions
  const finalQuestions = unique.slice(0, 8);

  return {
    success: true,
    engine: 'dealforge_heuristic_engine',
    summary: `Analyzed description for ${detectedDomains.length > 0 ? detectedDomains.join(', ') : 'General Software Application'} requirements. Generated ${finalQuestions.length} probing questions to prevent scope ambiguity.`,
    detectedDomains: detectedDomains.length > 0 ? detectedDomains : ['General Software Application'],
    questionCount: finalQuestions.length,
    questions: finalQuestions,
  };
}

/**
 * Optional Gemini API question generator
 */
async function callGeminiForQuestions(apiKey, description, projectTitle = '') {
  return new Promise((resolve, reject) => {
    const prompt = `You are a Senior Principal Solutions Architect and Enterprise B2B Proposal Consultant for DEALFORGE.
Analyze this client proposal request and project description.
Identify all technical ambiguities, missing specifications, unstated assumptions, third-party dependencies, and commercial risks.

PROJECT TITLE: "${projectTitle}"
PROJECT DESCRIPTION:
"""
${description}
"""

Generate 6 to 8 sharp, highly relevant probing questions that the IT agency should ask the client before finalizing the proposal and fixed price.

Return STRICTLY valid JSON with this exact schema:
{
  "summary": "<1-2 sentence overview of technical domains identified and risk areas>",
  "detectedDomains": ["<string>"],
  "questionCount": <number>,
  "questions": [
    {
      "question": "<The exact specific question to ask the client>",
      "category": "<e.g. Architecture | Integrations | Compliance | Scale | Delivery>",
      "priority": "Critical" | "High" | "Medium",
      "rationale": "<1 sentence explaining the commercial or architectural risk this question clarifies>"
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
      timeout: 10000,
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          const rawText = parsed.candidates[0].content.parts[0].text;
          const result = JSON.parse(rawText);
          result.success = true;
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
 * Main generateDiscoveryQuestions entrypoint
 */
async function generateDiscoveryQuestions(description, projectTitle = '') {
  if (!description || !description.trim()) {
    throw new Error('Project description is required to generate probing questions.');
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const geminiResult = await callGeminiForQuestions(apiKey, description, projectTitle);
      return geminiResult;
    } catch (err) {
      console.warn('[AI Question Generator] Gemini failed or timed out, using heuristic analyzer:', err.message);
    }
  }

  return generateQuestionsRuleBased(description, projectTitle);
}

module.exports = {
  generateDiscoveryQuestions,
};
