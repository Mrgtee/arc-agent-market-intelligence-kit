import type { EvidenceItem } from "@arc-agent-kit/evidence";

export type RiskLevel = "low" | "medium" | "high";
export type CallStatus = "active" | "expired" | "resolved";
export type UnlockStatus = "locked" | "pending" | "unlocked" | "mock_unlocked" | "failed";
export type PredictionLabel = "strong" | "lean" | "high_risk" | "avoid";
export type MarketKind = "yes_no" | "moneyline" | "spread" | "over_under" | "goal_range" | "multi_outcome";

export type SelectedOutcome = {
  option: string;
  outcomeIndex: number;
  marketPriceBps: number;
};

export type QualityGateReason =
  | "low_liquidity"
  | "wide_spread"
  | "low_edge"
  | "low_confidence"
  | "extreme_price"
  | "expired"
  | "missing_close_time"
  | "unsupported_market"
  | "unclear_outcome_mapping"
  | "duplicate";

export type QualityGateResult = {
  passed: boolean;
  reasons: QualityGateReason[];
  warnings: string[];
};

export type AgentCall = {
  id: string;
  marketId: string;
  marketTitle: string;
  marketKind: MarketKind;
  selectedOption: string;
  selectedOutcomeIndex: number;
  marketPriceBps: number;
  agentProbabilityBps: number;
  edgeBps: number;
  confidenceBps: number;
  riskLevel: RiskLevel;
  evidenceIds: string[];
  evidence?: EvidenceItem[];
  status: CallStatus;
  label: PredictionLabel;
  reasoningPreview: string;
  lockedReasoning: string;
  createdAt: string;
  expiresAt?: string;
};

export type SportsPrediction = AgentCall & {
  sport: "nba" | "mlb" | "nhl" | "soccer" | "ufc" | "football" | "tennis" | "esports" | "other";
  league?: string;
};

export function bpsToPercent(bps: number): string {
  return `${(bps / 100).toFixed(1)}%`;
}

export function clampBps(value: number): number {
  return Math.max(0, Math.min(10_000, Math.round(value)));
}

export function calculateEdgeBps(input: { marketPriceBps: number; agentProbabilityBps: number }): number {
  return clampBps(input.agentProbabilityBps) - clampBps(input.marketPriceBps);
}

export function riskFromConfidence(confidenceBps: number): RiskLevel {
  if (confidenceBps >= 7_000) return "low";
  if (confidenceBps >= 4_500) return "medium";
  return "high";
}

export function labelFromScore(input: { edgeBps: number; confidenceBps: number; avoid?: boolean }): PredictionLabel {
  if (input.avoid) return "avoid";
  if (input.edgeBps >= 500 && input.confidenceBps >= 6_500) return "strong";
  if (input.edgeBps >= 200 || input.confidenceBps >= 4_000) return "lean";
  return "high_risk";
}

export function scoreSelectedOutcome(input: {
  option: string;
  outcomeIndex: number;
  marketPriceBps: number;
  agentProbabilityBps: number;
  confidenceBps: number;
  avoid?: boolean;
}): SelectedOutcome & { edgeBps: number; riskLevel: RiskLevel; label: PredictionLabel } {
  const edgeBps = calculateEdgeBps(input);
  const riskLevel = riskFromConfidence(input.confidenceBps);
  const label = labelFromScore({ edgeBps, confidenceBps: input.confidenceBps, avoid: input.avoid });
  return { option: input.option, outcomeIndex: input.outcomeIndex, marketPriceBps: input.marketPriceBps, edgeBps, riskLevel, label };
}

export function isExpired(expiresAt?: string | null, now = new Date()): boolean {
  return Boolean(expiresAt && new Date(expiresAt).getTime() <= now.getTime());
}
