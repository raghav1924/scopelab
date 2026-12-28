import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateDonutTree,
  evaluateLayerPrecedence,
  generateScopeCode,
} from "../lib/scopeEngine.ts";
import { BUILTIN_SCOPES } from "../lib/presets.ts";

test("evaluateDonutTree protects nested nodes when donut limit is enabled", () => {
  const withLimit = evaluateDonutTree(BUILTIN_SCOPES[0]);
  assert.equal(withLimit.protectedCount, 2);
  assert.equal(withLimit.leakCount, 2);

  const withoutLimit = evaluateDonutTree({
    ...BUILTIN_SCOPES[0],
    enableDonutLimit: false,
  });
  assert.equal(withoutLimit.protectedCount, 0);
});

test("evaluateLayerPrecedence places unlayered CSS at highest rank", () => {
  const layers = evaluateLayerPrecedence(BUILTIN_SCOPES[0]);
  const last = layers[layers.length - 1];
  assert.equal(last.isUnlayered, true);
});

test("generateScopeCode emits @layer and @scope donut syntax", () => {
  const bundle = generateScopeCode(BUILTIN_SCOPES[0]);
  assert.match(bundle.css, /@layer reset, base, components, utilities;/);
  assert.match(bundle.css, /@scope \(\.card\) to \(\.card-slot\)/);
  assert.match(bundle.tailwind, /@layer components/);
});
