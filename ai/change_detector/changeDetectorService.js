/**
 * DEALFORGE AI - Intelligent Change Request Detector
 * Compares client post-approval requests against the original approved scope & deliverables.
 * Classifies into:
 *  - ALREADY_INCLUDED (in_scope)
 *  - ADDITIONAL_SCOPE (out_of_scope / scope expansion)
 *  - NEEDS_CLARIFICATION (unclear requirement)
 *
 * Supports Gemini API with intelligent fallback to semantic heuristic analysis.
 * NOTICE: AI classification is advisory. All change request decisions require
 * human agency review and mutual sign-off.
 */

const https = require('https');

const ADVISORY_NOTICE = 'AI classification is advisory. All change decisions require formal agency review and mutual client agreement.';

/**
 * Heuristic semantic change detector
 */
function detectChangeRuleBased(originalScope, deliverables, newRequest) {
  const reqText = (newRequest || '').trim();
  const reqLower = reqText.toLowerCase();

  const scopeText = (originalScope || '').toLowerCase();
  const delivs = Array.isArray(deliverables) ? deliverables : [];
  const delivText = delivs.map(d => `${d.name || ''} ${d.description || ''}`).join(' ').toLowerCase();
  const fullOriginal = `${scopeText} ${delivText}`;

  // Check for ambiguous / vague requests (Needs Clarification)
  const vagueTerms = [
    'more advanced', 'better', 'improve it', 'look nicer', 'faster',
    'modernize', 'make it pop', 'cool features', 'etc', 'stuff',
    'enhance', 'polish', 'optimize', 'next level'
  ];

  const words = reqText.split(/\s+/).filter(Boolean);
  const isTooShort = words.length <= 4;
  const isVague = vagueTerms.some(term => reqLower.includes(term)) && words.length <= 10;

  if (isVague || (isTooShort && !reqLower.includes('fix') && !reqLower.includes('bug'))) {
    return {
      classification: 'needs_clarification',
      classificationLabel: 'Needs Clarification',
      dbClassification: 'minor_change',
      confidenceLevel: '85%',
      explanation: `The requirement "${reqText}" is too vague to evaluate definitively against project boundaries. Specific acceptance criteria, user stories, or wireframes are required to determine scope impact.`,
      matchingOriginalScopeItems: findMatchingSnippets(fullOriginal, reqLower),
      newRequirementsDetected: [reqText],
      clarificationQuestions: [
        'Could you provide specific user flows or UI mockups for what you envision?',
        'What specific functional capabilities are needed beyond the existing agreed deliverables?',
        'Does this modify an existing screen or introduce completely new screens or workflows?'
      ],
      suggestedAgencyAction: 'Schedule a 15-minute scoping call with the client or request written functional specifications before committing.',
      estimatedCostImpact: null,
      estimatedTimelineImpact: null,
      advisoryNotice: ADVISORY_NOTICE,
      engine: 'dealforge_heuristic_engine',
    };
  }

  // Check if requirement keywords are already present in original scope
  // Extract distinctive keywords (length >= 4, ignoring common stop words)
  const stopWords = new Set(['this', 'that', 'with', 'from', 'have', 'need', 'want', 'please', 'make', 'should', 'would', 'could', 'screen', 'page']);
  const reqKeywords = words
    .map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(w => w.length >= 4 && !stopWords.has(w));

  const matchedKeywords = reqKeywords.filter(kw => fullOriginal.includes(kw));
  const matchRatio = reqKeywords.length > 0 ? (matchedKeywords.length / reqKeywords.length) : 0;

  // New capability indicators typically not in basic scopes
  const newCapPatterns = [
    { pattern: /payment|stripe|paypal|razorpay|checkout|billing/i, name: 'Payment Gateway Integration', cost: 2500, time: '+1-2 weeks' },
    { pattern: /ai|chatgpt|openai|llm|machine learning|gemini/i, name: 'AI / LLM Integration', cost: 4000, time: '+2-3 weeks' },
    { pattern: /mobile app|ios|android|react native|flutter/i, name: 'Mobile App Support (iOS/Android)', cost: 8500, time: '+4-6 weeks' },
    { pattern: /crm|hubspot|salesforce|zoho|webhook/i, name: 'Third-party CRM Sync', cost: 2000, time: '+1 week' },
    { pattern: /multi-language|i18n|localization|spanish|french|hindi/i, name: 'Multi-language Localization (i18n)', cost: 1800, time: '+1-2 weeks' },
    { pattern: /sms|twilio|otp phone|whatsapp/i, name: 'Telephony & SMS Gateway', cost: 1200, time: '+4-5 days' },
    { pattern: /accounting|quickbooks|xero|tally/i, name: 'Accounting System Integration', cost: 3200, time: '+2 weeks' },
    { pattern: /crypto|blockchain|web3|wallet/i, name: 'Web3 & Wallet Integration', cost: 5000, time: '+3 weeks' },
  ];

  const detectedNewCapabilities = [];
  let estimatedCost = 0;
  let maxTimeDays = 0;

  for (const cap of newCapPatterns) {
    if (cap.pattern.test(reqLower) && !cap.pattern.test(fullOriginal)) {
      detectedNewCapabilities.push(cap.name);
      estimatedCost += cap.cost;
      maxTimeDays = Math.max(maxTimeDays, 10);
    }
  }

  // Classification logic
  if (detectedNewCapabilities.length > 0 || matchRatio < 0.35) {
    // Additional Scope
    const costEstimate = estimatedCost > 0 ? estimatedCost : Math.min(5000, Math.max(1200, words.length * 150));
    const timelineEst = maxTimeDays > 0 ? '+1-2 weeks' : '+3-5 business days';

    return {
      classification: 'additional_scope',
      classificationLabel: 'Additional Scope',
      dbClassification: detectedNewCapabilities.length > 1 ? 'major_scope_expansion' : 'out_of_scope',
      confidenceLevel: '92%',
      explanation: `The submitted requirement introduces capabilities not present in the approved scope or deliverable roadmap: [${detectedNewCapabilities.join(', ') || 'Unlisted feature additions'}]. This represents additional billable scope.`,
      matchingOriginalScopeItems: findMatchingSnippets(fullOriginal, reqLower),
      newRequirementsDetected: detectedNewCapabilities.length > 0 ? detectedNewCapabilities : [reqText],
      clarificationQuestions: [
        'Is this requirement critical for the initial launch, or can it be slated for Phase 2?',
        'Does the client have active accounts/API credentials for any third-party services required?'
      ],
      suggestedAgencyAction: 'Issue a formal Change Order Addendum detailing the additional fee and timeline extension before starting development.',
      estimatedCostImpact: costEstimate,
      estimatedTimelineImpact: timelineEst,
      advisoryNotice: ADVISORY_NOTICE,
      engine: 'dealforge_heuristic_engine',
    };
  } else {
    // Already included
    return {
      classification: 'already_included',
      classificationLabel: 'Already Included in Scope',
      dbClassification: 'in_scope',
      confidenceLevel: '90%',
      explanation: `The requested requirement aligns with existing approved deliverable definitions and commitments. High keyword concordance (${Math.round(matchRatio * 100)}%) with the baseline proposal scope.`,
      matchingOriginalScopeItems: findMatchingSnippets(fullOriginal, reqLower),
      newRequirementsDetected: [],
      clarificationQuestions: [
        'Confirm whether any custom sub-features or third-party tools are expected beyond standard implementation.'
      ],
      suggestedAgencyAction: 'Acknowledge request to client and confirm implementation under the existing agreed milestone deliverable at no additional charge.',
      estimatedCostImpact: 0,
      estimatedTimelineImpact: 'No impact on baseline delivery date',
      advisoryNotice: ADVISORY_NOTICE,
      engine: 'dealforge_heuristic_engine',
    };
  }
}

function findMatchingSnippets(originalText, query) {
  const snippets = [];
  const queryWords = query.split(/\s+/).filter(w => w.length >= 4);

  for (const word of queryWords) {
    const idx = originalText.indexOf(word);
    if (idx !== -1) {
      const start = Math.max(0, idx - 40);
      const end = Math.min(originalText.length, idx + 60);
      const snippet = `...${originalText.substring(start, end).trim()}...`;
      if (!snippets.includes(snippet)) {
        snippets.push(snippet);
      }
    }
    if (snippets.length >= 2) break;
  }
  return snippets;
}

/**
 * Optional Gemini API integration
 */
async function callGeminiForChange(apiKey, originalScope, deliverables, newRequest) {
  return new Promise((resolve, reject) => {
    const prompt = `You are the DEALFORGE B2B SaaS Intelligent Change Request Detector.
Compare the client's new requirement against the original approved scope and deliverables.

ORIGINAL APPROVED SCOPE:
${originalScope}

DELIVERABLES:
${JSON.stringify(deliverables, null, 2)}

CLIENT NEW REQUIREMENT:
"${newRequest}"

Classify into exactly one of three:
1. "already_included" (request is already part of the approved scope/deliverables)
2. "additional_scope" (request introduces new work, third-party integrations, or features not in approved scope)
3. "needs_clarification" (request is too vague, ambiguous, or lacks actionable technical details)

Return strictly valid JSON:
{
  "classification": "already_included" | "additional_scope" | "needs_clarification",
  "classificationLabel": "Already Included in Scope" | "Additional Scope" | "Needs Clarification",
  "dbClassification": "in_scope" | "out_of_scope" | "minor_change" | "major_scope_expansion",
  "confidenceLevel": "<e.g. 94%>",
  "explanation": "<detailed rational justification>",
  "matchingOriginalScopeItems": ["<snippets or deliverable names from original>"],
  "newRequirementsDetected": ["<new functional items>"],
  "clarificationQuestions": ["<1-3 questions>"],
  "suggestedAgencyAction": "<practical recommendation for the agency>",
  "estimatedCostImpact": <number or null>,
  "estimatedTimelineImpact": "<string or null>"
}`;

    const postData = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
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
 * Main detectChangeRequest entrypoint
 */
async function detectChangeRequest(originalScope, deliverables, newRequest) {
  if (!newRequest || !newRequest.trim()) {
    throw new Error('New requirement text is required for change detection.');
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey.trim().length > 10) {
    try {
      return await callGeminiForChange(apiKey, originalScope, deliverables, newRequest);
    } catch (err) {
      console.warn('[AI Change Detector] Gemini API failed or timed out, using heuristic analyzer:', err.message);
    }
  }

  return detectChangeRuleBased(originalScope, deliverables, newRequest);
}

module.exports = {
  detectChangeRequest,
  ADVISORY_NOTICE,
};
