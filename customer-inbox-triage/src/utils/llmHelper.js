import Groq from 'groq-sdk';

/**
 * LLM Helper for categorizing customer support messages
 * Using Groq API for AI-powered categorization
 */

const VALID_CATEGORIES = [
  'Billing Issue',
  'Technical Problem',
  'General Inquiry',
  'Feature Request',
  'Unknown',
]

function getGroqApiKey() {
  const viteKey = import.meta.env?.VITE_GROQ_API_KEY
  if (viteKey) return viteKey

  // Node test runner fallback (no Vite env)
  const nodeEnv = globalThis.process?.env
  return nodeEnv?.VITE_GROQ_API_KEY || ''
}

/**
 * Categorize a customer support message using Groq AI
 *
 * @param {string} message - The customer support message
 * @returns {Promise<{category: string, reasoning: string}>}
 */
export async function categorizeMessage(message) {
  try {
    const apiKey = getGroqApiKey()
    if (!apiKey || apiKey.includes('your_groq_api_key')) {
      return getMockCategorization(message)
    }

    const groq = new Groq({
      apiKey,
      dangerouslyAllowBrowser: true, // local/assessment only — use a backend in production
    })

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are a customer support triage assistant for Relay AI.
Classify each message into exactly one category:
- Billing Issue: payments, invoices, subscriptions, refunds, charges
- Technical Problem: bugs, outages, errors, access/login failures, performance
- Feature Request: asking for new functionality or product improvements
- General Inquiry: questions, thanks, feedback, or informational requests
- Unknown: only if none of the above fit

If a message mixes topics (e.g. payment failed AND cannot access dashboard), prefer the category that blocks the customer most urgently (usually Technical Problem when access is lost, otherwise Billing Issue).

Respond with ONLY valid JSON (no markdown):
{"category":"<one of the categories>","reasoning":"<1-2 sentences>"}`,
        },
        {
          role: 'user',
          content: message,
        },
      ],
      temperature: 0.1,
    });

    const content = response.choices[0].message.content;
    return parseCategorization(content, message);
  } catch (error) {
    console.warn('Groq API failed, using mock response:', error.message);
    return getMockCategorization(message);
  }
}

/**
 * Parse model output into a validated category + reasoning.
 */
function parseCategorization(content, message) {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (VALID_CATEGORIES.includes(parsed.category)) {
        return {
          category: parsed.category,
          reasoning: parsed.reasoning || content,
        };
      }
    }
  } catch {
    // fall through to keyword parse
  }

  return inferCategoryFromText(content, message);
}

function inferCategoryFromText(content, message) {
  const haystack = `${content}\n${message}`.toLowerCase();

  if (
    haystack.includes('feature request') ||
    haystack.includes('feature') ||
    haystack.includes('enhancement')
  ) {
    return { category: 'Feature Request', reasoning: content };
  }
  if (
    haystack.includes('technical') ||
    haystack.includes('bug') ||
    haystack.includes('outage') ||
    haystack.includes('error')
  ) {
    return { category: 'Technical Problem', reasoning: content };
  }
  if (
    haystack.includes('billing') ||
    haystack.includes('payment') ||
    haystack.includes('invoice') ||
    haystack.includes('refund')
  ) {
    return { category: 'Billing Issue', reasoning: content };
  }
  if (
    haystack.includes('inquiry') ||
    haystack.includes('question') ||
    haystack.includes('general')
  ) {
    return { category: 'General Inquiry', reasoning: content };
  }

  return getMockCategorization(message);
}

/**
 * Mock categorization for when API is unavailable
 */
function getMockCategorization(message) {
  const lowerMessage = message.toLowerCase();

  const reasoningVariations = {
    billing: [
      'Based on keywords related to payments and billing, this appears to be a billing-related inquiry.',
      'This message contains billing terminology. The customer is likely experiencing payment or invoice issues.',
    ],
    technical: [
      'This message describes technical difficulties or system errors that may require engineering review.',
      'Based on error-related keywords, this appears to be a technical support issue.',
    ],
    feature: [
      'The customer is requesting enhancements or new functionality for the product team.',
      'This appears to be a feature request rather than an active support incident.',
    ],
    inquiry: [
      'This appears to be a general question about the product or service.',
      'The message is an informational request rather than a technical or billing incident.',
    ],
    positive: [
      'This message contains positive sentiment and appreciation rather than a support incident.',
    ],
    ambiguous: [
      'The message content is unclear. Manual review may be needed for proper categorization.',
    ],
  };

  const pick = (key) => {
    const reasons = reasoningVariations[key];
    return reasons[Math.floor(Math.random() * reasons.length)];
  };

  // Hybrid: payment + access loss → Technical (blocks usage)
  if (
    (lowerMessage.includes('payment') || lowerMessage.includes('billing') || lowerMessage.includes('credit card')) &&
    (lowerMessage.includes("can't access") ||
      lowerMessage.includes('cannot access') ||
      lowerMessage.includes('dashboard') ||
      lowerMessage.includes('locked out'))
  ) {
    return {
      category: 'Technical Problem',
      reasoning:
        'Hybrid billing/access issue: customer cannot use the product, so route as Technical Problem while billing is investigated.',
    };
  }

  if (
    lowerMessage.includes('bill') ||
    lowerMessage.includes('payment') ||
    lowerMessage.includes('charge') ||
    lowerMessage.includes('invoice') ||
    lowerMessage.includes('credit card') ||
    lowerMessage.includes('subscription') ||
    lowerMessage.includes('refund') ||
    (lowerMessage.includes('cancel') && lowerMessage.includes('account'))
  ) {
    return { category: 'Billing Issue', reasoning: pick('billing') };
  }

  if (
    lowerMessage.includes('bug') ||
    lowerMessage.includes('error') ||
    lowerMessage.includes('broken') ||
    lowerMessage.includes('not working') ||
    lowerMessage.includes('crash') ||
    lowerMessage.includes('down') ||
    lowerMessage.includes('server') ||
    lowerMessage.includes('database') ||
    lowerMessage.includes('loading') ||
    lowerMessage.includes('timeout') ||
    lowerMessage.includes('slow') ||
    (lowerMessage.includes('issue') && !lowerMessage.includes('no issue'))
  ) {
    return { category: 'Technical Problem', reasoning: pick('technical') };
  }

  if (
    lowerMessage.includes('feature') ||
    lowerMessage.includes('would like to see') ||
    lowerMessage.includes('suggestion') ||
    lowerMessage.includes('enhancement') ||
    lowerMessage.includes('would be great') ||
    lowerMessage.includes('would be really useful') ||
    (lowerMessage.includes('could you') && lowerMessage.includes('add')) ||
    (lowerMessage.includes('add') && (lowerMessage.includes('please') || lowerMessage.includes('could')))
  ) {
    return { category: 'Feature Request', reasoning: pick('feature') };
  }

  if (
    (lowerMessage.includes('thank') || lowerMessage.includes('thanks') || lowerMessage.includes('appreciate')) &&
    !lowerMessage.includes('but') &&
    !lowerMessage.includes('however')
  ) {
    return { category: 'General Inquiry', reasoning: pick('positive') };
  }

  if (
    lowerMessage.includes('how') ||
    lowerMessage.includes('what') ||
    lowerMessage.includes('when') ||
    lowerMessage.includes('where') ||
    lowerMessage.includes('can i') ||
    lowerMessage.includes('is there') ||
    lowerMessage.includes('?')
  ) {
    return { category: 'General Inquiry', reasoning: pick('inquiry') };
  }

  return { category: 'General Inquiry', reasoning: pick('ambiguous') };
}
