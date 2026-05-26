import type { UnlockStatus } from "@arc-agent-kit/agent-core";

export const ARC_TESTNET_CHAIN_ID = 5_042_002;
export const ARC_TESTNET_USDC_ADDRESS = "0x3600000000000000000000000000000000000000";

export type UnlockConfig = {
  chainId: number;
  usdcAddress: string;
  receiverAddress: string;
  mockMode?: boolean;
};

export type UnlockIntent = {
  callId: string;
  amountUsdc: string;
  receiverAddress: string;
  chainId: number;
  tokenAddress: string;
  memo: string;
};

const mockUnlocks = new Set<string>();

function key(callId: string, walletAddress: string) {
  return `${callId}:${walletAddress.toLowerCase()}`;
}

export function createUnlockIntent(input: { callId: string; amountUsdc: string; config: UnlockConfig }): UnlockIntent {
  if (!input.config.receiverAddress.startsWith("0x")) throw new Error("Unlock receiver must be an EVM address");
  return {
    callId: input.callId,
    amountUsdc: input.amountUsdc,
    receiverAddress: input.config.receiverAddress,
    chainId: input.config.chainId,
    tokenAddress: input.config.usdcAddress,
    memo: `unlock:${input.callId}`
  };
}

export function markMockUnlocked(callId: string, walletAddress: string): UnlockStatus {
  mockUnlocks.add(key(callId, walletAddress));
  return "mock_unlocked";
}

export function checkMockUnlockStatus(callId: string, walletAddress: string): UnlockStatus {
  return mockUnlocks.has(key(callId, walletAddress)) ? "mock_unlocked" : "locked";
}

export function isAnalysisUnlocked(status: UnlockStatus): boolean {
  return status === "unlocked" || status === "mock_unlocked";
}

export function shouldUseMockUnlock(config: UnlockConfig): boolean {
  return Boolean(config.mockMode);
}
