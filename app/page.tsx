'use client'

import { useState, useCallback } from 'react'
import {
  Moon,
  Sun,
  ChevronDown,
  ChevronUp,
  Loader2,
  Download,
  AlertCircle,
} from 'lucide-react'

// Types
interface CostBreakdownItem {
  component: string
  quantity: number
  unitCost: number
  monthly: number
  annual: number
}

interface CalculationResult {
  architecture: {
    agents: number
    knowledgeBases: number
    toolIntegrations: number
    raiComponents: number
  }
  costBreakdown: CostBreakdownItem[]
  tokenUsage: {
    monthlyInputTokens: number
    monthlyOutputTokens: number
    monthlyTokenCost: number
  }
  totalEstimate: {
    monthly: number
    annual: number
    confidenceRange: number
  }
  monthlySessions: number
}

// Utility functions
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num)
}

// Sample data generator
const generateSampleResult = (
  problemStatement: string,
  dailySessions: number,
  queriesPerSession: number,
  modelPreference: string
): CalculationResult => {
  // Analyze problem statement to determine complexity
  const complexity =
    problemStatement.length > 500 ? 'high' : problemStatement.length > 200 ? 'medium' : 'low'

  let agents = 1
  let knowledgeBases = 0
  let toolIntegrations = 0
  let raiComponents = 0

  if (complexity === 'high') {
    agents = 3
    knowledgeBases = 2
    toolIntegrations = 3
    raiComponents = 1
  } else if (complexity === 'medium') {
    agents = 2
    knowledgeBases = 1
    toolIntegrations = 2
    raiComponents = 0
  } else {
    agents = 1
    knowledgeBases = 1
    toolIntegrations = 1
    raiComponents = 0
  }

  const monthlySessions = dailySessions * 30
  const totalQueries = monthlySessions * queriesPerSession

  // Calculate tokens (varies by model)
  let avgInputTokens = 500
  let avgOutputTokens = 200
  let costPerMToken = 0.03

  if (modelPreference === 'gpt-5') {
    avgInputTokens = 800
    avgOutputTokens = 300
    costPerMToken = 0.06
  } else if (modelPreference === 'mini') {
    avgInputTokens = 200
    avgOutputTokens = 100
    costPerMToken = 0.01
  }

  const monthlyInputTokens = totalQueries * avgInputTokens
  const monthlyOutputTokens = totalQueries * avgOutputTokens
  const monthlyTokenCost = ((monthlyInputTokens + monthlyOutputTokens) / 1_000_000) * costPerMToken

  // Build cost breakdown
  const costBreakdown: CostBreakdownItem[] = [
    {
      component: 'Agents',
      quantity: agents,
      unitCost: 50,
      monthly: agents * 50,
      annual: agents * 50 * 12,
    },
    {
      component: 'Knowledge Bases',
      quantity: knowledgeBases,
      unitCost: 30,
      monthly: knowledgeBases * 30,
      annual: knowledgeBases * 30 * 12,
    },
    {
      component: 'Tool Integrations',
      quantity: toolIntegrations,
      unitCost: 25,
      monthly: toolIntegrations * 25,
      annual: toolIntegrations * 25 * 12,
    },
    {
      component: 'RAI Components',
      quantity: raiComponents,
      unitCost: 100,
      monthly: raiComponents * 100,
      annual: raiComponents * 100 * 12,
    },
    {
      component: 'Sessions',
      quantity: monthlySessions,
      unitCost: 0.1,
      monthly: monthlySessions * 0.1,
      annual: monthlySessions * 0.1 * 12,
    },
    {
      component: 'Tokens',
      quantity: Math.round((monthlyInputTokens + monthlyOutputTokens) / 1_000),
      unitCost: costPerMToken / 1000,
      monthly: monthlyTokenCost,
      annual: monthlyTokenCost * 12,
    },
  ]

  const monthlyTotal = costBreakdown.reduce((sum, item) => sum + item.monthly, 0)
  const annualTotal = costBreakdown.reduce((sum, item) => sum + item.annual, 0)

  return {
    architecture: {
      agents,
      knowledgeBases,
      toolIntegrations,
      raiComponents,
    },
    costBreakdown,
    tokenUsage: {
      monthlyInputTokens,
      monthlyOutputTokens,
      monthlyTokenCost,
    },
    totalEstimate: {
      monthly: monthlyTotal,
      annual: annualTotal,
      confidenceRange: 15,
    },
    monthlySessions,
  }
}

// Header Component
function Header({
  isDarkMode,
  onToggleDarkMode,
}: {
  isDarkMode: boolean
  onToggleDarkMode: () => void
}): JSX.Element {
  return (
    <header className="bg-slate-900 border-b border-slate-700 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">L</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Lyzr</h1>
            <p className="text-xs text-slate-400">Credit Calculator</p>
          </div>
        </div>
        <button
          onClick={onToggleDarkMode}
          className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
          title="Toggle dark mode"
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-slate-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-400" />
          )}
        </button>
      </div>
    </header>
  )
}

// Input Card Component
function InputCard({
  problemStatement,
  onProblemChange,
  selectedExample,
  onExampleSelect,
}: {
  problemStatement: string
  onProblemChange: (value: string) => void
  selectedExample: string
  onExampleSelect: (value: string) => void
}): JSX.Element {
  const examples = [
    'Customer support chatbot with knowledge base for 500 daily queries',
    'Document analysis agent with RAI components',
    'Multi-tool AI assistant with Gmail and Slack integration',
    'Healthcare appointment scheduling system',
    'E-commerce recommendation engine',
  ]

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-200 mb-2">
          Describe Your Use Case
        </label>
        <div className="relative">
          <textarea
            value={problemStatement}
            onChange={(e) => onProblemChange(e.target.value.slice(0, 1000))}
            placeholder="Describe your AI use case... (e.g., 'Customer support chatbot with knowledge base')"
            rows={4}
            maxLength={1000}
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
          />
          <div className="absolute bottom-3 right-3 text-xs text-slate-400">
            {problemStatement.length}/1000
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-200 mb-2">Example Prompts</label>
        <select
          value={selectedExample}
          onChange={(e) => {
            onExampleSelect(e.target.value)
            if (e.target.value) {
              onProblemChange(e.target.value)
            }
          }}
          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Select an example...</option>
          {examples.map((example, idx) => (
            <option key={idx} value={example}>
              {example}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

// Parameters Panel Component
function ParametersPanel({
  dailySessions,
  queriesPerSession,
  modelPreference,
  onDailySessionsChange,
  onQueriesPerSessionChange,
  onModelPreferenceChange,
  isExpanded,
  onToggleExpand,
}: {
  dailySessions: number
  queriesPerSession: number
  modelPreference: string
  onDailySessionsChange: (value: number) => void
  onQueriesPerSessionChange: (value: number) => void
  onModelPreferenceChange: (value: string) => void
  isExpanded: boolean
  onToggleExpand: () => void
}): JSX.Element {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
      <button
        onClick={onToggleExpand}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-750 transition-colors"
      >
        <h2 className="text-lg font-semibold text-slate-100">Usage Parameters</h2>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        )}
      </button>

      {isExpanded && (
        <div className="px-6 py-4 border-t border-slate-700 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-200">Daily Sessions</label>
              <span className="text-sm font-semibold text-blue-400 monospace">
                {formatNumber(dailySessions)}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={10000}
              step={10}
              value={dailySessions}
              onChange={(e) => onDailySessionsChange(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>10</span>
              <span>10,000</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-200">Queries per Session</label>
              <span className="text-sm font-semibold text-blue-400 monospace">
                {queriesPerSession}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={50}
              step={1}
              value={queriesPerSession}
              onChange={(e) => onQueriesPerSessionChange(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>1</span>
              <span>50</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Model Preference
            </label>
            <select
              value={modelPreference}
              onChange={(e) => onModelPreferenceChange(e.target.value)}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="gpt-4">GPT-4.1</option>
              <option value="gpt-5">GPT-5</option>
              <option value="mini">Mini</option>
            </select>
            <p className="text-xs text-slate-400 mt-2">
              {modelPreference === 'gpt-5'
                ? 'Most capable, higher cost'
                : modelPreference === 'mini'
                  ? 'Most economical option'
                  : 'Balanced performance and cost'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// Architecture Summary Card
function ArchitectureSummaryCard({
  architecture,
}: {
  architecture: {
    agents: number
    knowledgeBases: number
    toolIntegrations: number
    raiComponents: number
  }
}): JSX.Element {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-6">
      <h3 className="text-lg font-semibold text-slate-100">Architecture Summary</h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-700 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-purple-400 mb-1">{architecture.agents}</div>
          <div className="text-xs text-slate-400">Agents</div>
        </div>
        <div className="bg-slate-700 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-blue-400 mb-1">
            {architecture.knowledgeBases}
          </div>
          <div className="text-xs text-slate-400">Knowledge Bases</div>
        </div>
        <div className="bg-slate-700 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-blue-400 mb-1">{architecture.toolIntegrations}</div>
          <div className="text-xs text-slate-400">Integrations</div>
        </div>
        <div className="bg-slate-700 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-purple-400 mb-1">{architecture.raiComponents}</div>
          <div className="text-xs text-slate-400">RAI Components</div>
        </div>
      </div>

      <div className="bg-slate-700 rounded-lg p-4 text-xs text-slate-300 space-y-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold">Architecture Pattern:</span>
        </div>
        <div className="text-center py-2 font-mono text-slate-400">
          {architecture.agents === 1
            ? '[Single Agent]'
            : `[Manager Agent] → [Sub-Agent 1] ... [Sub-Agent ${architecture.agents - 1}]`}
        </div>
      </div>
    </div>
  )
}

// Cost Breakdown Table
function CostBreakdownTable({ items }: { items: CostBreakdownItem[] }): JSX.Element {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
      <h3 className="text-lg font-semibold text-slate-100 px-6 py-4 border-b border-slate-700">
        Cost Breakdown
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-700 sticky top-0">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-slate-200">Component</th>
              <th className="px-6 py-3 text-right font-semibold text-slate-200">Qty</th>
              <th className="px-6 py-3 text-right font-semibold text-slate-200">Unit Cost</th>
              <th className="px-6 py-3 text-right font-semibold text-slate-200">Monthly</th>
              <th className="px-6 py-3 text-right font-semibold text-slate-200">Annual</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr
                key={idx}
                className={`border-t border-slate-700 ${idx % 2 === 0 ? 'bg-slate-750' : 'bg-slate-800'}`}
              >
                <td className="px-6 py-3 text-slate-200">{item.component}</td>
                <td className="px-6 py-3 text-right text-slate-300 monospace">
                  {formatNumber(item.quantity)}
                </td>
                <td className="px-6 py-3 text-right text-slate-300 monospace">
                  ${item.unitCost.toFixed(2)}
                </td>
                <td className="px-6 py-3 text-right text-slate-100 font-semibold monospace">
                  {formatCurrency(item.monthly)}
                </td>
                <td className="px-6 py-3 text-right text-slate-100 font-semibold monospace">
                  {formatCurrency(item.annual)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Token Usage Card
function TokenUsageCard({
  tokenUsage,
}: {
  tokenUsage: {
    monthlyInputTokens: number
    monthlyOutputTokens: number
    monthlyTokenCost: number
  }
}): JSX.Element {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-4">
      <h3 className="text-lg font-semibold text-slate-100">Token Usage</h3>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-700 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Input Tokens (Monthly)</div>
          <div className="text-2xl font-bold text-blue-400 monospace">
            {formatNumber(tokenUsage.monthlyInputTokens)}
          </div>
        </div>
        <div className="bg-slate-700 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">Output Tokens (Monthly)</div>
          <div className="text-2xl font-bold text-blue-400 monospace">
            {formatNumber(tokenUsage.monthlyOutputTokens)}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-900 to-purple-900 rounded-lg p-4">
        <div className="text-xs text-slate-300 mb-1">Monthly Token Cost</div>
        <div className="text-3xl font-bold text-blue-300 monospace">
          {formatCurrency(tokenUsage.monthlyTokenCost)}
        </div>
      </div>
    </div>
  )
}

// Total Estimate Card
function TotalEstimateCard({
  totalEstimate,
}: {
  totalEstimate: {
    monthly: number
    annual: number
    confidenceRange: number
  }
}): JSX.Element {
  const minMonthly = totalEstimate.monthly * (1 - totalEstimate.confidenceRange / 100)
  const maxMonthly = totalEstimate.monthly * (1 + totalEstimate.confidenceRange / 100)

  return (
    <div className="bg-gradient-to-br from-purple-900 to-blue-900 border border-purple-700 rounded-lg p-6 space-y-4">
      <h3 className="text-lg font-semibold text-slate-100">Total Estimate</h3>

      <div>
        <div className="text-sm text-slate-300 mb-2">Monthly Cost</div>
        <div className="text-4xl font-bold text-blue-300 monospace">
          {formatCurrency(totalEstimate.monthly)}
        </div>
      </div>

      <div>
        <div className="text-sm text-slate-300 mb-2">Annual Projection</div>
        <div className="text-3xl font-bold text-purple-300 monospace">
          {formatCurrency(totalEstimate.annual)}
        </div>
      </div>

      <div className="pt-4 border-t border-purple-700">
        <div className="text-xs text-slate-400 mb-2">Confidence Range (±{totalEstimate.confidenceRange}%)</div>
        <div className="text-sm text-slate-300 monospace">
          {formatCurrency(minMonthly)} - {formatCurrency(maxMonthly)}/month
        </div>
      </div>
    </div>
  )
}

// Results Panel Component
function ResultsPanel({
  result,
  isVisible,
  isLoading,
}: {
  result: CalculationResult | null
  isVisible: boolean
  isLoading: boolean
}): JSX.Element | null {
  if (!isVisible || !result) return null

  return (
    <div className="space-y-6 slide-in-up">
      <div className="flex items-center gap-2 text-sm text-blue-400">
        <AlertCircle className="w-4 h-4" />
        <span>Calculation complete. Review your pricing estimate below.</span>
      </div>

      <ArchitectureSummaryCard architecture={result.architecture} />
      <CostBreakdownTable items={result.costBreakdown} />
      <TokenUsageCard tokenUsage={result.tokenUsage} />
      <TotalEstimateCard totalEstimate={result.totalEstimate} />

      <div className="flex gap-3">
        <button
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
          title="Export results as PDF"
        >
          <Download className="w-4 h-4" />
          Export to PDF
        </button>
        <button
          className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-100 font-semibold py-3 rounded-lg transition-colors"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          Recalculate
        </button>
      </div>
    </div>
  )
}

// Main App Component
export default function CreditCalculatorApp(): JSX.Element {
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [problemStatement, setProblemStatement] = useState('')
  const [selectedExample, setSelectedExample] = useState('')
  const [dailySessions, setDailySessions] = useState(100)
  const [queriesPerSession, setQueriesPerSession] = useState(10)
  const [modelPreference, setModelPreference] = useState('gpt-4')
  const [parametersExpanded, setParametersExpanded] = useState(true)
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCalculate = useCallback(async () => {
    if (!problemStatement.trim()) {
      setError('Please describe your use case')
      return
    }

    setError(null)
    setIsLoading(true)

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Generate sample result based on inputs
      const calculationResult = generateSampleResult(
        problemStatement,
        dailySessions,
        queriesPerSession,
        modelPreference
      )

      setResult(calculationResult)
    } catch (err) {
      setError('Failed to calculate credits. Please try again.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }, [problemStatement, dailySessions, queriesPerSession, modelPreference])

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <Header isDarkMode={isDarkMode} onToggleDarkMode={() => setIsDarkMode(!isDarkMode)} />

      <main className="min-h-screen bg-slate-900 py-8 px-4">
        <div className="max-w-3xl mx-auto space-y-6">
          <InputCard
            problemStatement={problemStatement}
            onProblemChange={setProblemStatement}
            selectedExample={selectedExample}
            onExampleSelect={setSelectedExample}
          />

          <ParametersPanel
            dailySessions={dailySessions}
            queriesPerSession={queriesPerSession}
            modelPreference={modelPreference}
            onDailySessionsChange={setDailySessions}
            onQueriesPerSessionChange={setQueriesPerSession}
            onModelPreferenceChange={setModelPreference}
            isExpanded={parametersExpanded}
            onToggleExpand={() => setParametersExpanded(!parametersExpanded)}
          />

          {error && (
            <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <button
            onClick={handleCalculate}
            disabled={isLoading || !problemStatement.trim()}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-lg transition-all flex items-center justify-center gap-2 text-lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Calculating...
              </>
            ) : (
              'Calculate Credits'
            )}
          </button>

          <ResultsPanel result={result} isVisible={!isLoading && result !== null} isLoading={isLoading} />
        </div>
      </main>
    </div>
  )
}
