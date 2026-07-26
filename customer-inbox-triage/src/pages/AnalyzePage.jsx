import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import { categorizeMessage } from '../utils/llmHelper'
import { calculateUrgency } from '../utils/urgencyScorer'
import { getRecommendedAction, shouldEscalate } from '../utils/templates'

const MIN_MESSAGE_LENGTH = 5

function AnalyzePage() {
  const [message, setMessage] = useState('')
  const [customerSeverity, setCustomerSeverity] = useState('Medium')
  const [results, setResults] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    // Check for example message from home page
    const exampleMessage = localStorage.getItem('exampleMessage')
    if (exampleMessage) {
      setMessage(exampleMessage)
      localStorage.removeItem('exampleMessage')
    }
  }, [])

  const handleAnalyze = async () => {
    const trimmed = message.trim()
    if (!trimmed) {
      setValidationError('Please enter a message to analyze.')
      return
    }
    if (trimmed.length < MIN_MESSAGE_LENGTH) {
      setValidationError(`Please enter at least ${MIN_MESSAGE_LENGTH} characters so triage has enough context.`)
      return
    }

    setValidationError('')
    setIsLoading(true)
    setResults(null)

    try {
      // Run categorization (LLM call)
      const { category, reasoning } = await categorizeMessage(trimmed)

      // Content-aware urgency, lightly informed by customer self-report
      const urgency = calculateUrgency(trimmed, customerSeverity)

      // Urgency-aware recommendation + escalation
      const recommendedAction = getRecommendedAction(category, urgency)
      const escalate = shouldEscalate(category, urgency, trimmed)

      const analysisResult = {
        message: trimmed,
        category,
        urgency,
        customerSeverity,
        recommendedAction,
        escalate,
        reasoning,
        timestamp: new Date().toISOString()
      }

      setResults(analysisResult)

      // Save to history
      const history = JSON.parse(localStorage.getItem('triageHistory') || '[]')
      history.push(analysisResult)
      localStorage.setItem('triageHistory', JSON.stringify(history))
    } catch (error) {
      console.error('Error analyzing message:', error)
      alert('Error analyzing message. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    setMessage('')
    setCustomerSeverity('Medium')
    setResults(null)
    setValidationError('')
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Analyze Customer Message</h1>
          <p className="text-gray-600 mb-6">
            Paste a customer support message below to automatically categorize and prioritize.
          </p>

          {/* Input Section */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Customer Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste customer message here..."
              className="w-full border border-gray-300 rounded-lg p-3 h-40 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
            <div className="text-sm text-gray-500 mt-1">
              {message.length} characters
            </div>
            {validationError && (
              <p className="text-sm text-red-600 mt-2">{validationError}</p>
            )}
          </div>

          {/* Severity Selector */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Customer-reported severity (optional signal)
            </label>
            <select
              value={customerSeverity}
              onChange={(e) => setCustomerSeverity(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            >
              <option value="Low">Low - Not urgent, general inquiry</option>
              <option value="Medium">Medium - Moderate issue, needs attention</option>
              <option value="High">High - Urgent, immediate assistance needed</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className={`flex-1 py-3 rounded-lg font-semibold ${isLoading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Analyzing...
                </span>
              ) : (
                'Analyze Message'
              )}
            </button>
            <button
              onClick={handleClear}
              disabled={isLoading}
              className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Analysis Results</h2>

            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Category</div>
                <div className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-semibold">
                  {results.category}
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Customer Severity</div>
                <div className={`inline-block px-4 py-2 rounded-lg font-semibold ${results.customerSeverity === 'High' ? 'bg-red-200 text-red-900' :
                    results.customerSeverity === 'Medium' ? 'bg-yellow-200 text-yellow-900' :
                      'bg-green-200 text-green-900'
                  }`}>
                  {results.customerSeverity}
                </div>
                <p className="text-xs text-gray-500 mt-1">Self-reported by customer</p>
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Auto-Calculated Urgency</div>
                <div className={`inline-block px-4 py-2 rounded-lg font-semibold ${results.urgency === 'High' ? 'bg-red-200 text-red-900' :
                    results.urgency === 'Medium' ? 'bg-yellow-200 text-yellow-900' :
                      'bg-green-200 text-green-900'
                  }`}>
                  {results.urgency}
                </div>
                <p className="text-xs text-gray-500 mt-1">Calculated by system heuristics</p>
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Recommended Action</div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-gray-800">{results.recommendedAction}</p>
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Escalation</div>
                <div className={`inline-block px-4 py-2 rounded-lg font-semibold ${
                  results.escalate
                    ? 'bg-orange-200 text-orange-900'
                    : 'bg-slate-100 text-slate-700'
                }`}>
                  {results.escalate ? 'Escalate to specialist / on-call' : 'Handle in standard queue'}
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">AI Reasoning</div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="prose prose-sm max-w-none text-gray-700">
                    <ReactMarkdown>
                      {results.reasoning}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  const text = `Category: ${results.category}\nCustomer Severity: ${results.customerSeverity}\nUrgency: ${results.urgency}\nEscalate: ${results.escalate ? 'Yes' : 'No'}\nRecommendation: ${results.recommendedAction}\n\nReasoning: ${results.reasoning}`
                  navigator.clipboard.writeText(text)
                  alert('Results copied to clipboard!')
                }}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 font-semibold"
              >
                📋 Copy Results
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalyzePage
