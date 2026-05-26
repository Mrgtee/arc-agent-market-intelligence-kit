import { makeEvidenceItem, type EvidenceItem } from "./index.ts";

export type CircleActionStatus = "mock" | "success" | "failed" | "unsupported";

export type CircleAction = {
  id: string;
  actionType: "x402_support_check" | "x402_paid_evidence";
  status: CircleActionStatus;
  provider: string;
  url?: string;
  amountUsdc?: string;
  chain?: string;
  error?: string;
  createdAt: string;
};

export async function checkX402SupportPlaceholder(url: string, enabled = false): Promise<CircleAction> {
  return {
    id: `support-${Date.now()}`,
    actionType: "x402_support_check",
    status: enabled ? "unsupported" : "mock",
    provider: new URL(url).host,
    url,
    error: enabled ? "Real x402 support check not implemented in starter kit." : "MOCK_MODE: no paid request attempted.",
    createdAt: new Date().toISOString()
  };
}

export async function requestPaidEvidencePlaceholder(input: { url: string; query: string; enabled?: boolean }): Promise<{ evidence?: EvidenceItem; action: CircleAction }> {
  const action = await checkX402SupportPlaceholder(input.url, input.enabled);
  if (!input.enabled) return { action };
  return { action: { ...action, status: "unsupported", actionType: "x402_paid_evidence" } };
}

export function fallbackFreeEvidence(summary: string): EvidenceItem {
  return makeEvidenceItem({ id: "free-fallback", sourceType: "manual", title: "Free fallback evidence", summary, paid: false });
}
