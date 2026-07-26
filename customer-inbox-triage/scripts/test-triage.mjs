/**
 * Deterministic triage regression checks (no API key required).
 */
import { calculateUrgency } from '../src/utils/urgencyScorer.js'
import { getRecommendedAction, shouldEscalate } from '../src/utils/templates.js'
import { categorizeMessage } from '../src/utils/llmHelper.js'

// Force mock path by temporarily breaking env if needed — categorizeMessage
// already falls back to mock when Groq fails. We call mock indirectly via
// a local re-test of expected mock categories by importing through analyze flow.

const cases = [
  {
    name: 'production DB outage',
    message: 'Database connection lost',
    expectUrgency: 'High',
    expectEscalate: true,
  },
  {
    name: 'short server outage',
    message: 'Server down now',
    expectUrgency: 'High',
    expectEscalate: true,
  },
  {
    name: 'ALL CAPS production outage',
    message: 'OUR ENTIRE PRODUCTION SITE IS DOWN',
    expectUrgency: 'High',
    expectEscalate: true,
  },
  {
    name: 'friendly thank you with exclamations',
    message:
      'Thank you so much! Your team has been incredibly helpful and I really appreciate the fast response to my question earlier today!',
    expectUrgency: 'Low',
    expectEscalate: false,
  },
  {
    name: 'long non-urgent praise',
    message:
      "Hi! I was just browsing through your website and noticed you have a really nice design! I especially like the color scheme and the way you've organized the navigation menu! Everything looks so professional and clean! Just wanted to share my positive feedback!",
    expectUrgency: 'Low',
    expectEscalate: false,
  },
  {
    name: 'feature request',
    message: 'Could you add an export to CSV feature? Would be really useful for my monthly reports.',
    expectUrgency: 'Low',
    expectActionIncludes: 'product',
    expectNotActionIncludes: 'billing portal',
  },
  {
    name: 'hybrid payment + access',
    message:
      "My payment failed and now I can't access the dashboard. Is there a bug or do I need to update my credit card?",
    expectUrgency: 'High',
    expectEscalate: true,
  },
  {
    name: 'business hours inquiry',
    message: 'What are your business hours?',
    expectUrgency: 'Low',
    expectEscalate: false,
  },
  {
    name: 'payment page loading forever',
    message:
      'I tried to update my payment method but the page keeps loading forever. Is this a known issue?',
    expectUrgency: 'High',
    expectEscalate: true,
  },
]

let failed = 0

for (const testCase of cases) {
  const urgency = calculateUrgency(testCase.message)
  const action = getRecommendedAction('Feature Request', urgency)
  const technicalAction = getRecommendedAction('Technical Problem', urgency)
  const escalate = shouldEscalate('Technical Problem', urgency, testCase.message)

  const errors = []

  if (testCase.expectUrgency && urgency !== testCase.expectUrgency) {
    errors.push(`urgency=${urgency}, expected ${testCase.expectUrgency}`)
  }
  if (typeof testCase.expectEscalate === 'boolean' && escalate !== testCase.expectEscalate) {
    errors.push(`escalate=${escalate}, expected ${testCase.expectEscalate}`)
  }
  if (testCase.expectActionIncludes) {
    const hay = action.toLowerCase()
    if (!hay.includes(testCase.expectActionIncludes.toLowerCase())) {
      errors.push(`action missing "${testCase.expectActionIncludes}": ${action}`)
    }
  }
  if (testCase.expectNotActionIncludes) {
    const hay = action.toLowerCase()
    if (hay.includes(testCase.expectNotActionIncludes.toLowerCase())) {
      errors.push(`action unexpectedly contains "${testCase.expectNotActionIncludes}": ${action}`)
    }
  }

  // sanity: high technical issues should not recommend browser restart only
  if (urgency === 'High' && technicalAction.toLowerCase().includes('restart their browser') && !technicalAction.toLowerCase().includes('escalate')) {
    errors.push(`weak high-urgency technical action: ${technicalAction}`)
  }

  if (errors.length) {
    failed += 1
    console.error(`FAIL  ${testCase.name}`)
    errors.forEach((e) => console.error(`  - ${e}`))
  } else {
    console.log(`PASS  ${testCase.name} → ${urgency}${typeof testCase.expectEscalate === 'boolean' ? ` / escalate=${escalate}` : ''}`)
  }
}

// Feature request template must not be billing portal at any urgency
for (const urgency of ['Low', 'Medium', 'High']) {
  const action = getRecommendedAction('Feature Request', urgency)
  if (action.toLowerCase().includes('billing portal')) {
    failed += 1
    console.error(`FAIL  feature-request template still mentions billing portal (${urgency})`)
  } else {
    console.log(`PASS  feature-request template clean (${urgency})`)
  }
}

// Mock categorization smoke tests (uses fallback when no API key)
const categorizationCases = [
  {
    name: 'categorize feature request',
    message: 'Could you add an export to CSV feature? Would be really useful for my monthly reports.',
    expectCategory: 'Feature Request',
  },
  {
    name: 'categorize outage',
    message: 'Our production server is down',
    expectCategory: 'Technical Problem',
  },
  {
    name: 'categorize hybrid payment+access',
    message:
      "My payment failed and now I can't access the dashboard. Is there a bug or do I need to update my credit card?",
    expectCategory: 'Technical Problem',
  },
]

for (const testCase of categorizationCases) {
  const result = await categorizeMessage(testCase.message)
  if (result.category !== testCase.expectCategory) {
    failed += 1
    console.error(`FAIL  ${testCase.name}: category=${result.category}, expected ${testCase.expectCategory}`)
  } else {
    console.log(`PASS  ${testCase.name} → ${result.category}`)
  }
}

if (failed > 0) {
  console.error(`\n${failed} test(s) failed`)
  process.exit(1)
}

console.log('\nAll triage checks passed')
