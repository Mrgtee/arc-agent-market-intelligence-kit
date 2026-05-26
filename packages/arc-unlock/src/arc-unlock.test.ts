import test from "node:test";
import assert from "node:assert/strict";
import { ARC_TESTNET_CHAIN_ID, ARC_TESTNET_USDC_ADDRESS, checkMockUnlockStatus, createUnlockIntent, isAnalysisUnlocked, markMockUnlocked } from "./index.ts";

test("unlock intent uses Arc USDC config", () => {
  const intent = createUnlockIntent({ callId: "call-1", amountUsdc: "0.05", config: { chainId: ARC_TESTNET_CHAIN_ID, usdcAddress: ARC_TESTNET_USDC_ADDRESS, receiverAddress: "0x0000000000000000000000000000000000000001" } });
  assert.equal(intent.chainId, 5042002);
  assert.equal(intent.tokenAddress, ARC_TESTNET_USDC_ADDRESS);
  assert.equal(intent.memo, "unlock:call-1");
});

test("mock unlock state supports local development", () => {
  assert.equal(checkMockUnlockStatus("call-1", "0xabc"), "locked");
  assert.equal(markMockUnlocked("call-1", "0xabc"), "mock_unlocked");
  assert.equal(isAnalysisUnlocked(checkMockUnlockStatus("call-1", "0xABC")), true);
});
