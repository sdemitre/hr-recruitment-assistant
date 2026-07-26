/**
 * Recommendation Templates - Maps categories + urgency to recommended actions
 */

const actionTemplates = {
  'Billing Issue': {
    High: 'Escalate to billing specialist immediately — verify payment failure and restore account access.',
    Medium: 'Ask user to check billing portal; if unresolved, escalate to billing support.',
    Low: 'Send billing FAQ / portal link and offer follow-up if needed.',
  },
  'Technical Problem': {
    High: 'Escalate to on-call engineering — treat as possible production/access outage.',
    Medium: 'Collect repro steps, browser/app version, and screenshots; open a support ticket.',
    Low: 'Suggest basic troubleshooting (refresh/restart) and document if it persists.',
  },
  'General Inquiry': {
    High: 'Prioritize a same-day human reply with the requested information.',
    Medium: 'Respond with the most relevant FAQ answer and confirm it resolves the question.',
    Low: 'Respond with FAQ link or standard info template.',
  },
  'Feature Request': {
    High: 'Acknowledge request, log in product backlog, and notify product owner for review.',
    Medium: 'Thank the customer, capture details, and route to product backlog.',
    Low: 'Log as product feedback and send a short acknowledgment.',
  },
  Unknown: {
    High: 'Review manually and escalate if customer impact is unclear but severe.',
    Medium: 'Review manually to assign the correct queue.',
    Low: 'Review manually when capacity allows.',
  },
}

/**
 * Get recommended action for a given category and urgency
 *
 * @param {string} category - The message category
 * @param {string} [urgency='Medium'] - The urgency level
 * @returns {string} - Recommended next step
 */
export function getRecommendedAction(category, urgency = 'Medium') {
  const byCategory = actionTemplates[category]
  if (!byCategory) return 'No recommendation available.'
  return byCategory[urgency] || byCategory.Medium || 'Review manually.'
}

/**
 * Get all available categories
 *
 * @returns {string[]} - List of categories
 */
export function getAvailableCategories() {
  return Object.keys(actionTemplates)
}

/**
 * Determines if message should be escalated
 *
 * @param {string} category - The message category
 * @param {string} urgency - The urgency level
 * @param {string} message - The original message
 * @returns {boolean} - Whether to escalate
 */
export function shouldEscalate(category, urgency, message) {
  if (urgency === 'High') return true

  const lower = (message || '').toLowerCase()
  const criticalSignals =
    /\b(production|outage|down|breach|can't access|cannot access|payment failed)\b/.test(lower)

  if (criticalSignals && (category === 'Technical Problem' || category === 'Billing Issue')) {
    return true
  }

  return false
}
