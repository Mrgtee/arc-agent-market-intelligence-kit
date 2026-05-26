import test from "node:test";
import assert from "node:assert/strict";
import { buildEvidencePacket, makeEvidenceItem, validateEvidenceCitations } from "./index.ts";

test("evidence packet hashes and validates supplied ids", () => {
  const packet = buildEvidencePacket({
    createdAt: "2026-01-01T00:00:00.000Z",
    items: [makeEvidenceItem({ id: "market", sourceType: "market_data", title: "Market price", summary: "YES trades at 54%" })]
  });
  assert.match(packet.hash, /^0x[0-9a-f]{64}$/);
  assert.deepEqual(validateEvidenceCitations(packet, ["market"]), { ok: true, unknownIds: [] });
  assert.deepEqual(validateEvidenceCitations(packet, ["missing"]), { ok: false, unknownIds: ["missing"] });
});

test("duplicate evidence ids are rejected", () => {
  const item = makeEvidenceItem({ id: "dup", sourceType: "manual", title: "A", summary: "B" });
  assert.throws(() => buildEvidencePacket({ items: [item, item] }), /Duplicate evidence id/);
});
