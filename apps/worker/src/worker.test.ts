import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("worker exposes required commands and mock mode", () => {
  const text = readFileSync("apps/worker/src/index.ts", "utf8");
  for (const command of ["health", "scan", "sports", "expire"]) assert.match(text, new RegExp(`command === "${command}"`));
  assert.match(text, /MOCK_MODE/);
  assert.match(text, /evaluateQualityGates/);
});
