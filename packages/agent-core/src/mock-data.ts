import type { AgentCall, SportsPrediction } from "./index.ts";

export const sampleCalls: AgentCall[] = [
  {
    id: "call-1",
    marketId: "mock-btc-100k",
    marketTitle: "Will BTC close above $100k this quarter?",
    marketKind: "yes_no",
    selectedOption: "YES",
    selectedOutcomeIndex: 0,
    marketPriceBps: 5200,
    agentProbabilityBps: 5900,
    edgeBps: 700,
    confidenceBps: 6800,
    riskLevel: "medium",
    evidenceIds: ["market-price", "orderbook-depth", "manual-context"],
    status: "active",
    label: "strong",
    reasoningPreview: "Market is liquid, spread is tight, and evidence supports a modest YES edge.",
    lockedReasoning: "The mock council prefers YES because market depth is healthy, the selected outcome is clearly mapped, and the estimated probability exceeds the market price after applying conservative confidence gates.",
    createdAt: "2026-01-01T00:00:00.000Z",
    expiresAt: "2027-01-01T00:00:00.000Z"
  }
];

export const sampleSportsPredictions: SportsPrediction[] = [
  {
    id: "sports-1",
    marketId: "mock-soccer-total-25",
    marketTitle: "Example FC vs Demo United: Total Goals 2.5",
    marketKind: "over_under",
    sport: "soccer",
    league: "Example League",
    selectedOption: "Over 2.5 goals",
    selectedOutcomeIndex: 0,
    marketPriceBps: 4700,
    agentProbabilityBps: 5350,
    edgeBps: 650,
    confidenceBps: 6100,
    riskLevel: "medium",
    evidenceIds: ["market-price", "team-form", "manual-context"],
    status: "active",
    label: "lean",
    reasoningPreview: "The selected total has positive edge in mock scoring, but confidence is not high enough for a strong label.",
    lockedReasoning: "The mock sports council sees enough scoring context to lean over, while still flagging injury/news uncertainty. This is sample data, not financial advice.",
    createdAt: "2026-01-01T00:00:00.000Z",
    expiresAt: "2027-01-01T00:00:00.000Z"
  }
];
