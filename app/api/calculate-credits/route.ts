import { NextRequest, NextResponse } from 'next/server'

interface CalculateCreditsRequest {
  problemStatement: string
  dailySessions: number
  queriesPerSession: number
  modelPreference: string
}

interface CostBreakdownItem {
  component: string
  quantity: number
  unitCost: number
  monthly: number
  annual: number
}

interface CalculateCreditsResponse {
  success: boolean
  data?: {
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
  error?: string
}

export async function POST(request: NextRequest): Promise<NextResponse<CalculateCreditsResponse>> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const problemStatement = body?.problemStatement as string | undefined
    const dailySessions = body?.dailySessions as number | undefined
    const queriesPerSession = body?.queriesPerSession as number | undefined
    const modelPreference = body?.modelPreference as string | undefined

    // Validate input
    if (!problemStatement ?? !problemStatement?.trim() || problemStatement?.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Problem statement is required',
        },
        { status: 400 }
      )
    }

    if ((problemStatement ?? '').length > 1000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Problem statement must be 1000 characters or less',
        },
        { status: 400 }
      )
    }

    if (!dailySessions ?? (dailySessions ?? 0) < 10 || (dailySessions ?? 0) > 10000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Daily sessions must be between 10 and 10,000',
        },
        { status: 400 }
      )
    }

    if (!queriesPerSession ?? (queriesPerSession ?? 0) < 1 || (queriesPerSession ?? 0) > 50) {
      return NextResponse.json(
        {
          success: false,
          error: 'Queries per session must be between 1 and 50',
        },
        { status: 400 }
      )
    }

    const validModels = ['gpt-4', 'gpt-5', 'mini']
    if (!modelPreference || !validModels.includes(modelPreference ?? '')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid model preference',
        },
        { status: 400 }
      )
    }

    // Calculate architecture based on complexity
    const complexity =
      (problemStatement ?? '').length > 500
        ? 'high'
        : (problemStatement ?? '').length > 200
          ? 'medium'
          : 'low'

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

    const monthlySessions = (dailySessions ?? 1) * 30
    const totalQueries = monthlySessions * (queriesPerSession ?? 1)

    // Calculate tokens based on model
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

    return NextResponse.json(
      {
        success: true,
        data: {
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
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Calculate credits error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    )
  }
}
