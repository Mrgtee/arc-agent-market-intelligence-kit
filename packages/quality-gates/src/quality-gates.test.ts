import test from "node:test";
import assert from "node:assert/strict";
import { defaultQualityGateConfig, evaluateQualityGates } from "./index.ts";

const base = {
  marketId: "m1",
  closeTime: "2027-01-01T00:00:00.000Z",
  liquidityUsd: 50_000,
  spreadBps: 100,
  marketPriceBps: 5000,
  edgeBps: 600,
  confidenceBps: 6500,
  selectedOption: "YES",
  selectedOutcomeIndex: 0,
  supported: true
};

test("quality gates pass valid selected outcome candidates", () => {
  assert.deepEqual(evaluateQualityGates(base).reasons, []);
  assert.equal(evaluateQualityGates(base).passed, true);
});

test("quality gates return structured skip reasons", () => {
  const result = evaluateQualityGates({ ...base, closeTime: null, liquidityUsd: 1, spreadBps: 9999, marketPriceBps: 50, selectedOption: null });
  assert.deepEqual(result.reasons.sort(), ["extreme_price", "low_liquidity", "missing_close_time", "unclear_outcome_mapping", "wide_spread"].sort());
});

test("duplicate gate catches already stored markets", () => {
  const result = evaluateQualityGates(base, { ...defaultQualityGateConfig, existingMarketIds: new Set(["m1"]) });
  assert.equal(result.passed, false);
  assert.ok(result.reasons.includes("duplicate"));
});
