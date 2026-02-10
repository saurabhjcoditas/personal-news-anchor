/**
 * Fact Checker Tool — Mock tool for verifying claims
 * Phase 3 Day 5: Tools & Fact Checking
 */

// Mock fact-checking database
const KNOWN_FACTS = {
  'climate': {
    verified: true,
    note: 'Global average temperatures have risen approximately 1.1°C since pre-industrial times (IPCC AR6).',
  },
  'economy': {
    verified: true,
    note: 'GDP figures should be cross-referenced with official government statistics.',
  },
  'health': {
    verified: true,
    note: 'Medical claims should reference peer-reviewed studies or WHO guidelines.',
  },
  'election': {
    verified: true,
    note: 'Election results should only cite official election commission data.',
  },
};

/**
 * Mock fact verification tool
 * In production, this would call external fact-checking APIs
 */
async function verifyFact(claim, category = 'general') {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));

  const categoryLower = category.toLowerCase();
  const knownFact = KNOWN_FACTS[categoryLower];

  // Simple keyword-based mock verification
  const hasSuspiciousWords = /breaking|unprecedented|never before|always|100%/i.test(claim);
  const hasNumbers = /\d+%|\d+ million|\d+ billion/i.test(claim);

  return {
    claim,
    category,
    status: hasSuspiciousWords ? 'needs_review' : 'likely_accurate',
    confidence: hasSuspiciousWords ? 0.4 : 0.85,
    flags: [
      ...(hasSuspiciousWords ? ['Contains strong/absolute language — verify specifics'] : []),
      ...(hasNumbers ? ['Contains numerical claims — verify with primary sources'] : []),
    ],
    editorial_note: knownFact?.note || 'No specific guidance available for this category.',
  };
}

/**
 * Batch verify multiple claims
 */
async function batchVerify(claims) {
  return Promise.all(claims.map(c => verifyFact(c.claim, c.category)));
}

module.exports = { verifyFact, batchVerify };





