import type { QualityGateReason, QualityGateResult } from "@arc-agent-kit/agent-core";
import { isExpired } from "@arc-agent-kit/agent-core";

export type MarketCandidate = {
  marketId: string;
  closeTime?: string | null;
  liquidityUsd?: number | null;
  spreadBps?: number | null;
  marketPriceBps?: number | null;
  edgeBps?: number | null;
  confidenceBps?: number | null;
  selectedOption?: string | null;
  selectedOutcomeIndex?: number | null;
  supported?: boolean;
};

export type QualityGateConfig = {
  minLiquidityUsd: number;
  maxSpreadBps: number;
  minEdgeBps: number;
  minConfidenceBps: number;
  minPriceBps: number;
  maxPriceBps: number;
  existingMarketIds?: Set<string>;
};

export const defaultQualityGateConfig: QualityGateConfig = {
  minLiquidityUsd: 25_000,
  maxSpreadBps: 500,
  minEdgeBps: 300,
  minConfidenceBps: 5_000,
  minPriceBps: 1_000,
  maxPriceBps: 9_000
};

function add(reasons: QualityGateReason[], reason: QualityGateReason) {
  if (!reasons.includes(reason)) reasons.push(reason);
}

export function evaluateQualityGates(candidate: MarketCandidate, config: QualityGateConfig = defaultQualityGateConfig): QualityGateResult {
  const reasons: QualityGateReason[] = [];
  const warnings: string[] = [];

  if (candidate.supported === false) add(reasons, "unsupported_market");
  if (!candidate.closeTime) add(reasons, "missing_close_time");
  if (candidate.closeTime && isExpired(candidate.closeTime)) add(reasons, "expired");
  if ((candidate.liquidityUsd ?? 0) < config.minLiquidityUsd) add(reasons, "low_liquidity");
  if (candidate.spreadBps == null || candidate.spreadBps > config.maxSpreadBps) add(reasons, "wide_spread");
  if (Math.abs(candidate.edgeBps ?? 0) < config.minEdgeBps) add(reasons, "low_edge");
  if ((candidate.confidenceBps ?? 0) < config.minConfidenceBps) add(reasons, "low_confidence");
  const price = candidate.marketPriceBps;
  if (price == null || price < config.minPriceBps || price > config.maxPriceBps) add(reasons, "extreme_price");
  if (!candidate.selectedOption || candidate.selectedOutcomeIndex == null || candidate.selectedOutcomeIndex < 0) add(reasons, "unclear_outcome_mapping");
  if (config.existingMarketIds?.has(candidate.marketId)) add(reasons, "duplicate");

  if (candidate.edgeBps && candidate.edgeBps < 0) warnings.push("Agent probability is below market price for selected option.");
  return { passed: reasons.length === 0, reasons, warnings };
}
