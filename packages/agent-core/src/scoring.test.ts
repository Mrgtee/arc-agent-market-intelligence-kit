import test from "node:test";
import assert from "node:assert/strict";
import { isExpired, labelFromScore, riskFromConfidence, scoreSelectedOutcome } from "./index.ts";

test("selected outcome scoring calculates edge and risk", () => {
  const result = scoreSelectedOutcome({ option: "Over 2.5", outcomeIndex: 1, marketPriceBps: 4400, agentProbabilityBps: 5100, confidenceBps: 6600 });
  assert.equal(result.edgeBps, 700);
  assert.equal(result.label, "strong");
  assert.equal(result.riskLevel, "medium");
});

test("risk and labels degrade honestly", () => {
  assert.equal(riskFromConfidence(3000), "high");
  assert.equal(labelFromScore({ edgeBps: 100, confidenceBps: 3000 }), "high_risk");
  assert.equal(labelFromScore({ edgeBps: 900, confidenceBps: 8000, avoid: true }), "avoid");
});

test("expiry helper detects old calls", () => {
  assert.equal(isExpired("2025-01-01T00:00:00.000Z", new Date("2026-01-01T00:00:00.000Z")), true);
  assert.equal(isExpired("2027-01-01T00:00:00.000Z", new Date("2026-01-01T00:00:00.000Z")), false);
});
