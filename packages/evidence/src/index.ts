import { createHash } from "node:crypto";

export type EvidenceSourceType = "market_data" | "orderbook" | "news" | "social" | "x402_paid" | "manual";

export type EvidenceItem = {
  id: string;
  sourceType: EvidenceSourceType;
  title: string;
  summary: string;
  url?: string;
  timestamp: string;
  paid: boolean;
  metadata?: Record<string, unknown>;
};

export type EvidencePacket = {
  id: string;
  createdAt: string;
  items: EvidenceItem[];
  hash: string;
};

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => `${JSON.stringify(key)}:${stableJson(val)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

export function hashEvidenceItems(items: EvidenceItem[]): string {
  return `0x${createHash("sha256").update(stableJson(items)).digest("hex")}`;
}

export function buildEvidencePacket(input: { id?: string; items: EvidenceItem[]; createdAt?: string }): EvidencePacket {
  const createdAt = input.createdAt ?? new Date().toISOString();
  const ids = new Set<string>();
  for (const item of input.items) {
    if (!item.id.trim()) throw new Error("Evidence item id is required");
    if (ids.has(item.id)) throw new Error(`Duplicate evidence id: ${item.id}`);
    ids.add(item.id);
    if (!item.title.trim() || !item.summary.trim()) throw new Error(`Evidence ${item.id} is missing title or summary`);
  }
  return {
    id: input.id ?? `evidence-${createdAt}`,
    createdAt,
    items: input.items,
    hash: hashEvidenceItems(input.items)
  };
}

export function validateEvidenceCitations(packet: EvidencePacket, citedEvidenceIds: string[]): { ok: boolean; unknownIds: string[] } {
  const supplied = new Set(packet.items.map((item) => item.id));
  const unknownIds = citedEvidenceIds.filter((id) => !supplied.has(id));
  return { ok: unknownIds.length === 0, unknownIds };
}

export function makeEvidenceItem(input: Omit<EvidenceItem, "timestamp" | "paid"> & { timestamp?: string; paid?: boolean }): EvidenceItem {
  return {
    ...input,
    timestamp: input.timestamp ?? new Date().toISOString(),
    paid: input.paid ?? input.sourceType === "x402_paid"
  };
}
