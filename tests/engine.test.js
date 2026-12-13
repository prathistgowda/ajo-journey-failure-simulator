import test from "node:test";
import assert from "node:assert/strict";
import { PRESETS, simulate, buildReport } from "../src/engine.js";

test("happy path is ready with one send and no duplicate impact", () => {
  const result = simulate(PRESETS.happyPath.config);
  assert.equal(result.readinessScore, 100);
  assert.equal(result.metrics.sends, 1);
  assert.equal(result.metrics.duplicateImpacts, 0);
  assert.match(result.verdict, /^READY/);
});

test("Maya composition failure is held with duplicate impacts", () => {
  const result = simulate(PRESETS.mayaComposition.config);
  assert.match(result.verdict, /^HOLD/);
  assert.ok(result.findings.some((item) => item.id === "consent-after-entry"));
  assert.ok(result.findings.some((item) => item.id === "timeout-no-idempotency"));
  assert.ok(result.metrics.duplicateImpacts >= 2);
});

test("pre-send consent gate suppresses a revoked-consent send", () => {
  const result = simulate({
    consentRevokedDuringWait: true,
    preSendConsentGate: true,
  });
  assert.equal(result.metrics.sends, 0);
  assert.equal(result.metrics.suppressed, 1);
  assert.ok(!result.findings.some((item) => item.id === "consent-after-entry"));
});

test("idempotency key prevents timeout retry duplication", () => {
  const result = simulate({
    customActionOutcome: "timeout-after-accept",
    idempotencyKey: true,
  });
  assert.equal(result.metrics.sends, 1);
  assert.equal(result.metrics.duplicateImpacts, 0);
  assert.equal(result.metrics.unknownOutcomes, 1);
});

test("volume above endpoint capacity creates a capacity finding", () => {
  const result = simulate(PRESETS.volumeCollapse.config);
  assert.ok(result.metrics.utilization > 1);
  assert.ok(result.findings.some((item) => item.id === "endpoint-capacity"));
});

test("report contains verdict, findings, and synthetic-data disclosure", () => {
  const result = simulate(PRESETS.consentTrap.config);
  const report = buildReport(result, PRESETS.consentTrap.label);
  assert.match(report, /Consent trap/);
  assert.match(report, /HOLD/);
  assert.match(report, /No Adobe system or customer data/);
});
