import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { calculateEdgeBps, labelFromScore, riskFromConfidence, type AgentCall, type SportsPrediction } from "@arc-agent-kit/agent-core";
import { buildEvidencePacket, makeEvidenceItem } from "@arc-agent-kit/evidence";
import { evaluateQualityGates } from "@arc-agent-kit/quality-gates";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const storePath = join(root, ".mock-store/calls.json");

type MockMarket = {
  marketId: string;
  title: string;
  kind: AgentCall["marketKind"];
  sport?: SportsPrediction["sport"];
  closeTime: string;
  liquidityUsd: number;
  spreadBps: number;
  marketPriceBps: number;
  agentProbabilityBps: number;
  selectedOption: string;
  selectedOutcomeIndex: number;
};

const mockMarkets: MockMarket[] = [
  { marketId: "mock-btc-100k", title: "Will BTC close above $100k this quarter?", kind: "yes_no", closeTime: "2027-01-01T00:00:00.000Z", liquidityUsd: 50_000, spreadBps: 120, marketPriceBps: 5200, agentProbabilityBps: 5900, selectedOption: "YES", selectedOutcomeIndex: 0 },
  { marketId: "mock-soccer-total-25", title: "Example FC vs Demo United: Total Goals 2.5", kind: "over_under", sport: "soccer", closeTime: "2027-01-01T00:00:00.000Z", liquidityUsd: 40_000, spreadBps: 150, marketPriceBps: 4700, agentProbabilityBps: 5350, selectedOption: "Over 2.5 goals", selectedOutcomeIndex: 0 },
  { marketId: "mock-low-liquidity", title: "Unsupported thin market", kind: "multi_outcome", closeTime: "2027-01-01T00:00:00.000Z", liquidityUsd: 100, spreadBps: 800, marketPriceBps: 9500, agentProbabilityBps: 5100, selectedOption: "Outcome A", selectedOutcomeIndex: 0 }
];

async function readStore(): Promise<AgentCall[]> {
  try { return JSON.parse(await readFile(storePath, "utf8")) as AgentCall[]; } catch { return []; }
}

async function writeStore(calls: AgentCall[]) {
  await mkdir(dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(calls, null, 2));
}

function analyzeMarket(market: MockMarket): AgentCall | SportsPrediction {
  const edgeBps = calculateEdgeBps(market);
  const confidenceBps = Math.min(8_000, 4_000 + Math.abs(edgeBps) * 3);
  const riskLevel = riskFromConfidence(confidenceBps);
  const label = labelFromScore({ edgeBps, confidenceBps });
  const evidence = buildEvidencePacket({ items: [
    makeEvidenceItem({ id: "market-price", sourceType: "market_data", title: "Market price", summary: `${market.selectedOption} trades at ${market.marketPriceBps / 100}%` }),
    makeEvidenceItem({ id: "orderbook-depth", sourceType: "orderbook", title: "Mock orderbook", summary: `Spread ${market.spreadBps} bps, liquidity $${market.liquidityUsd}` }),
    makeEvidenceItem({ id: "manual-context", sourceType: "manual", title: "Starter-kit context", summary: "Placeholder council context for local development." })
  ] });
  const base: AgentCall = {
    id: `${market.sport ? "sports" : "call"}-${market.marketId}`,
    marketId: market.marketId,
    marketTitle: market.title,
    marketKind: market.kind,
    selectedOption: market.selectedOption,
    selectedOutcomeIndex: market.selectedOutcomeIndex,
    marketPriceBps: market.marketPriceBps,
    agentProbabilityBps: market.agentProbabilityBps,
    edgeBps,
    confidenceBps,
    riskLevel,
    evidenceIds: evidence.items.map((item) => item.id),
    evidence: evidence.items,
    status: "active",
    label,
    reasoningPreview: "Mock council found a selected outcome with enough structure to inspect.",
    lockedReasoning: `Evidence hash ${evidence.hash}. This is where your real model reasoning, counterarguments, and citations go.`,
    createdAt: new Date().toISOString(),
    expiresAt: market.closeTime
  };
  return market.sport ? { ...base, sport: market.sport } : base;
}

async function scan(kind: "all" | "sports") {
  const existing = await readStore();
  const existingIds = new Set(existing.map((call) => call.marketId));
  const candidates = mockMarkets.filter((market) => kind === "sports" ? Boolean(market.sport) : !market.sport);
  const stored: AgentCall[] = [];
  const skipped: Array<{ marketId: string; reasons: string[] }> = [];
  for (const market of candidates) {
    const edgeBps = calculateEdgeBps(market);
    const confidenceBps = Math.min(8_000, 4_000 + Math.abs(edgeBps) * 3);
    const gate = evaluateQualityGates({ ...market, edgeBps, confidenceBps, supported: true }, { minLiquidityUsd: 25_000, maxSpreadBps: 500, minEdgeBps: 300, minConfidenceBps: 5_000, minPriceBps: 1_000, maxPriceBps: 9_000, existingMarketIds: existingIds });
    if (!gate.passed) { skipped.push({ marketId: market.marketId, reasons: gate.reasons }); continue; }
    stored.push(analyzeMarket(market));
  }
  await writeStore([...existing, ...stored]);
  return { ok: true, command: kind === "sports" ? "sports" : "scan", discovered: candidates.length, stored: stored.length, skipped };
}

async function expire() {
  const now = Date.now();
  const calls = await readStore();
  const next = calls.map((call) => call.expiresAt && new Date(call.expiresAt).getTime() <= now ? { ...call, status: "expired" as const } : call);
  await writeStore(next);
  return { ok: true, command: "expire", expired: next.filter((call) => call.status === "expired").length };
}

async function main() {
  const command = process.argv[2] ?? "health";
  if (command === "health") return { ok: true, command, mockMode: process.env.MOCK_MODE !== "false", arcChainId: 5042002 };
  if (command === "scan") return scan("all");
  if (command === "sports") return scan("sports");
  if (command === "expire") return expire();
  throw new Error(`Unknown command: ${command}`);
}

main().then((result) => console.log(JSON.stringify(result, null, 2))).catch((error) => { console.error(error); process.exit(1); });
