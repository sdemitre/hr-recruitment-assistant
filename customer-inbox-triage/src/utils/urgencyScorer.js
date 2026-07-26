/**
 * Urgency Scorer - Content-aware urgency calculation for support triage.
 *
 * Prioritizes message meaning (outages, access loss, security) over
 * punctuation, length, or wall-clock time — which previously mislabeled
 * production emergencies as Low and thank-you notes as High.
 */

const CRITICAL_PATTERNS = [
  /\b(production|prod)\b.*\b(down|outage|offline|unavailable)\b/i,
  /\b(down|outage|offline|unavailable)\b.*\b(production|prod|server|database|db|site|app)\b/i,
  /\b(server|database|db|system|site|service)\s+(is\s+)?(down|offline|unreachable)\b/i,
  /\b(database|db)\s+connection\s+(lost|failed|refused|error)\b/i,
  /\b(data\s*loss|security\s*breach|hacked|ransomware|compromised)\b/i,
  /\b(cannot|can't|cant|unable to)\s+(log\s*in|login|access|authenticate)\b/i,
  /\b(all\s+users?|everyone|entire\s+team)\b.*\b(affected|locked\s*out|down)\b/i,
]

const HIGH_PATTERNS = [
  /\b(urgent|asap|emergency|critical|immediately|right\s+away)\b/i,
  /\b(payment\s+failed|charge\s+failed|billing\s+error|double\s+charged)\b/i,
  /\b(can't|cannot|cant|unable|blocked|broken|crash(ed|ing)?|outage)\b/i,
  /\b(not\s+working|won't\s+load|keeps?\s+(timing\s+out|loading|failing))\b/i,
  /\b(error|bug|timeout|500|502|503)\b/i,
]

const MEDIUM_PATTERNS = [
  /\b(issue|problem|help|support|trouble|confused|stuck)\b/i,
  /\b(slow|glitch|weird|unexpected|incorrect)\b/i,
  /\b(refund|invoice|subscription|upgrade|cancel)\b/i,
]

const LOW_PATTERNS = [
  /\b(thank\s*you|thanks|appreciate|grateful|kudos)\b/i,
  /\b(love|great|excellent|amazing|wonderful|happy with)\b/i,
  /\b(feature\s+request|would\s+be\s+(nice|great|useful)|could\s+you\s+add)\b/i,
  /\b(just\s+wanted\s+to|fyi|for\s+your\s+information|feedback)\b/i,
  /\b(business\s+hours|how\s+do\s+i|what\s+are\s+your)\b/i,
]

function matchesAny(message, patterns) {
  return patterns.some((pattern) => pattern.test(message))
}

function isLikelyPositiveOnly(message) {
  const lower = message.toLowerCase()
  const hasPositive =
    /\b(thank|thanks|appreciate|love|great|excellent|amazing|wonderful|happy)\b/.test(lower)
  const hasProblemSignal =
    matchesAny(message, CRITICAL_PATTERNS) ||
    matchesAny(message, HIGH_PATTERNS) ||
    /\b(but|however|unfortunately|issue|problem|broken|error|down)\b/i.test(message)

  return hasPositive && !hasProblemSignal
}

/**
 * Calculate urgency for a customer support message.
 *
 * @param {string} message - Customer message text
 * @param {string|null} [customerSeverity=null] - Optional self-reported severity (Low|Medium|High)
 * @returns {"High"|"Medium"|"Low"}
 */
export function calculateUrgency(message, customerSeverity = null) {
  if (!message || !message.trim()) return 'Low'

  const text = message.trim()

  // Praise / pure feedback should never be escalated by punctuation volume.
  if (isLikelyPositiveOnly(text)) {
    return 'Low'
  }

  if (matchesAny(text, CRITICAL_PATTERNS)) {
    return 'High'
  }

  let score = 40

  if (matchesAny(text, HIGH_PATTERNS)) score += 45
  if (matchesAny(text, MEDIUM_PATTERNS)) score += 15
  if (matchesAny(text, LOW_PATTERNS)) score -= 25

  // ALL CAPS short shouts are often genuinely urgent ("SERVER DOWN").
  const letters = text.replace(/[^a-zA-Z]/g, '')
  if (letters.length >= 8 && text === text.toUpperCase()) {
    score += 25
  }

  // Light punctuation signal only — never the primary driver.
  const exclamationCount = (text.match(/!/g) || []).length
  if (exclamationCount >= 1 && matchesAny(text, HIGH_PATTERNS)) {
    score += 5
  }

  // Blend optional customer self-report without letting it override clear content.
  if (customerSeverity === 'High') score += 15
  if (customerSeverity === 'Low') score -= 10

  if (score >= 70) return 'High'
  if (score <= 35) return 'Low'
  return 'Medium'
}
