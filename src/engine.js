/**
 * AJO Journey Failure Simulator — deterministic simulation engine.
 *
 * This is an educational, synthetic model of production failure modes in
 * Adobe Journey Optimizer journeys. It does not connect to Adobe Experience
 * Platform, does not use customer data, and does not claim to reproduce
 * Adobe's internal execution semantics. Its purpose is to make the
 * composition of identity, timing, consent, retries, capping, content, and
 * observability risks inspectable before a journey is published.
 */

export const DEFAULT_CONFIG = Object.freeze({
  identityShiftDuringWait: false,
  consentRevokedDuringWait: false,
  preSendConsentGate: true,
  duplicateEvent: false,
  reentryAllowed: false,
  staleProfileAtDecision: false,
  missingPersonalization: false,
  fallbackContent: true,
  cappedAtSend: false,
  capCheckedAtPreSend: true,
  customActionOutcome: "success", // success | timeout-after-accept | server-error | auth-error
  idempotencyKey: true,
  fallbackPath: true,
  volume: 10000,
  endpointCapacityPerMinute: 600,
  journeyWindowMinutes: 60,
  observabilityIds: true,
});

export const PRESETS = Object.freeze({
  happyPath: {
    label: "Happy path",
    description: "Clean identity, consent, action, content, and capacity.",
    config: { ...DEFAULT_CONFIG },
  },
  mayaComposition: {
    label: "Maya: composition failure",
    description:
      "Device identity becomes known during a 3-day wait, consent is revoked, a duplicate event arrives, and the custom action times out after acceptance.",
    config: {
      ...DEFAULT_CONFIG,
      identityShiftDuringWait: true,
      consentRevokedDuringWait: true,
      preSendConsentGate: false,
      duplicateEvent: true,
      reentryAllowed: true,
      staleProfileAtDecision: true,
      customActionOutcome: "timeout-after-accept",
      idempotencyKey: false,
      fallbackPath: false,
      observabilityIds: false,
    },
  },
  consentTrap: {
    label: "Consent trap",
    description: "Entry eligibility is correct, but permission changes during the wait.",
    config: {
      ...DEFAULT_CONFIG,
      consentRevokedDuringWait: true,
      preSendConsentGate: false,
    },
  },
  timeoutDuplicate: {
    label: "Timeout duplicate",
    description: "The downstream system accepts the request, then the caller times out and retries.",
    config: {
      ...DEFAULT_CONFIG,
      customActionOutcome: "timeout-after-accept",
      idempotencyKey: false,
      fallbackPath: true,
    },
  },
  volumeCollapse: {
    label: "Volume collapse",
    description: "Dry-run scale exceeds the downstream endpoint's safe throughput.",
    config: {
      ...DEFAULT_CONFIG,
      volume: 250000,
      endpointCapacityPerMinute: 500,
      journeyWindowMinutes: 60,
    },
  },
  uglyData: {
    label: "Ugly data",
    description: "Missing personalization and stale profile values reach content rendering.",
    config: {
      ...DEFAULT_CONFIG,
      staleProfileAtDecision: true,
      missingPersonalization: true,
      fallbackContent: false,
    },
  },
});

const SEVERITY_WEIGHT = { critical: 28, high: 18, medium: 10, low: 4 };

function finding(id, severity, title, detail, recommendation, node) {
  return { id, severity, title, detail, recommendation, node };
}

function event(time, node, title, detail, status = "ok") {
  return { time, node, title, detail, status };
}

export function normalizeConfig(input = {}) {
  const config = { ...DEFAULT_CONFIG, ...input };
  config.volume = Math.max(1, Number(config.volume) || DEFAULT_CONFIG.volume);
  config.endpointCapacityPerMinute = Math.max(
    1,
    Number(config.endpointCapacityPerMinute) || DEFAULT_CONFIG.endpointCapacityPerMinute,
  );
  config.journeyWindowMinutes = Math.max(
    1,
    Number(config.journeyWindowMinutes) || DEFAULT_CONFIG.journeyWindowMinutes,
  );
  if (!["success", "timeout-after-accept", "server-error", "auth-error"].includes(config.customActionOutcome)) {
    config.customActionOutcome = "success";
  }
  return config;
}

export function simulate(input = {}) {
  const c = normalizeConfig(input);
  const timeline = [];
  const findings = [];
  let sends = 0;
  let duplicateImpacts = 0;
  let suppressed = 0;
  let downstreamAttempts = 0;
  let downstreamAccepted = 0;
  let unknownOutcomes = 0;

  timeline.push(
    event("Day 0 · 09:00", "Entry", "Profile enters journey", "Synthetic profile Maya qualifies at entry."),
  );

  if (c.identityShiftDuringWait) {
    timeline.push(
      event(
        "Day 1 · 14:20",
        "Identity",
        "Device identity becomes known",
        "ECID-led entry is later linked to a known CRM identity during the wait.",
        "warn",
      ),
    );
    findings.push(
      finding(
        "identity-shift",
        "high",
        "Identity changed after entry",
        "Entry, decision, suppression, and reporting may use different identity namespaces unless the authoritative namespace is explicit at each step.",
        "Define the authoritative namespace at entry, condition, action, and reporting; test anonymous-to-known and merge-during-wait cases.",
        "Identity",
      ),
    );
  } else {
    timeline.push(event("Day 0 · 09:01", "Identity", "Identity stable", "The same known identity is used through the journey."));
  }

  timeline.push(event("Day 0–3", "Wait", "Three-day wait", "Timing allows consent, eligibility, identity, and profile attributes to change."));

  if (c.consentRevokedDuringWait) {
    timeline.push(
      event("Day 2 · 11:05", "Consent", "Customer unsubscribes", "Marketing email consent changes after entry eligibility was evaluated.", "warn"),
    );
    if (c.preSendConsentGate) {
      suppressed += 1;
      timeline.push(
        event("Day 3 · 09:00", "Consent gate", "Pre-send gate suppresses send", "Live permission is checked immediately before the channel action.", "ok"),
      );
    } else {
      findings.push(
        finding(
          "consent-after-entry",
          "critical",
          "Consent revoked during wait, but no pre-send gate",
          "The journey can send using an entry-time snapshot even though permission is live state.",
          "Add a pre-send consent/suppression gate after waits, branches, retries, and channel switches; prove suppression in reporting.",
          "Consent gate",
        ),
      );
    }
  }

  if (c.staleProfileAtDecision) {
    timeline.push(
      event("Day 3 · 09:00", "Condition", "Condition uses stale profile", "A late attribute update has not reached the decision snapshot.", "warn"),
    );
    findings.push(
      finding(
        "stale-profile",
        "high",
        "Decision made on stale profile data",
        "Branch correctness in a clean test does not prove freshness under production ingestion and merge latency.",
        "State the freshness requirement for every condition and test late, conflicting, and out-of-order attribute updates.",
        "Condition",
      ),
    );
  } else {
    timeline.push(event("Day 3 · 09:00", "Condition", "Condition evaluated", "Profile data is fresh enough for the designed decision."));
  }

  if (c.duplicateEvent) {
    timeline.push(
      event("Day 3 · 09:02", "Entry", "Duplicate event arrives", "The same business event is delivered again, out of order.", "warn"),
    );
    if (c.reentryAllowed) {
      findings.push(
        finding(
          "duplicate-reentry",
          "critical",
          "Duplicate event can re-enter the journey",
          "Re-entrance turns a duplicate delivery into a second customer impact and multiplies fatigue/capping exposure.",
          "Use a business-event deduplication key, define re-entrance wait, and distinguish a genuine new opportunity from a duplicate.",
          "Entry",
        ),
      );
    } else {
      timeline.push(event("Day 3 · 09:02", "Entry", "Re-entrance blocked", "The duplicate does not create a second journey instance."));
    }
  }

  if (c.cappedAtSend) {
    if (c.capCheckedAtPreSend) {
      suppressed += 1;
      timeline.push(event("Day 3 · 09:03", "Fatigue", "Cap reached; send suppressed", "Fatigue is checked at send time, not only at entry."));
    } else {
      findings.push(
        finding(
          "cap-entry-only",
          "high",
          "Frequency cap checked only at entry",
          "Other journeys can consume the cap during the wait, so entry-time eligibility no longer proves send-time eligibility.",
          "Check fatigue/capping immediately before send and reconcile cap suppression separately from consent suppression.",
          "Fatigue",
        ),
      );
    }
  }

  const capacity = c.endpointCapacityPerMinute * c.journeyWindowMinutes;
  const utilization = c.volume / capacity;
  if (utilization > 1) {
    findings.push(
      finding(
        "endpoint-capacity",
        utilization > 3 ? "critical" : "high",
        "Audience volume exceeds downstream capacity",
        `${c.volume.toLocaleString()} profiles in ${c.journeyWindowMinutes} minutes require ${Math.ceil(
          c.volume / c.journeyWindowMinutes,
        ).toLocaleString()}/min, above the endpoint's safe ${c.endpointCapacityPerMinute.toLocaleString()}/min.`,
        "Use Dry run for scale, then throttle, stagger entry, raise endpoint capacity, or redesign the action contract before publishing.",
        "Custom action",
      ),
    );
    timeline.push(
      event("Day 3 · 09:04", "Custom action", "Endpoint saturation risk", `Projected utilization ${(utilization * 100).toFixed(0)}% of safe capacity.`, "error"),
    );
  }

  const consentBlocked = c.consentRevokedDuringWait && c.preSendConsentGate;
  const capBlocked = c.cappedAtSend && c.capCheckedAtPreSend;
  const canSend = !consentBlocked && !capBlocked;

  if (canSend) {
    downstreamAttempts += 1;
    if (c.customActionOutcome === "success") {
      downstreamAccepted += 1;
      sends += 1;
      timeline.push(event("Day 3 · 09:05", "Custom action", "Action accepted once", "Downstream system confirms completion."));
    } else if (c.customActionOutcome === "timeout-after-accept") {
      downstreamAccepted += 1;
      unknownOutcomes += 1;
      timeline.push(
        event(
          "Day 3 · 09:05",
          "Custom action",
          "Timeout after downstream acceptance",
          "The request succeeded downstream, but the journey sees an unknown outcome and retries.",
          "error",
        ),
      );
      downstreamAttempts += 1;
      if (c.idempotencyKey) {
        sends += 1;
        timeline.push(
          event("Day 3 · 09:06", "Custom action", "Retry deduplicated", "The same idempotency key prevents a second customer impact."),
        );
      } else {
        downstreamAccepted += 1;
        duplicateImpacts += 1;
        sends += 2;
        findings.push(
          finding(
            "timeout-no-idempotency",
            "critical",
            "Retry creates duplicate customer impact",
            "Timeout-after-accept is not a clean failure. Without an idempotency key, retry can repeat an already accepted action.",
            "Send a stable business idempotency key and define receiver behavior for repeated keys, unknown outcomes, and reconciliation.",
            "Custom action",
          ),
        );
      }
      if (!c.fallbackPath) {
        findings.push(
          finding(
            "no-fallback",
            "high",
            "No designed fallback for unknown outcome",
            "The profile can stop silently or continue without an operational signal when the final action state is unknown.",
            "Design fallback, hold, exit, and alerting behavior for timeout and unknown final state before launch.",
            "Fallback",
          ),
        );
      }
    } else if (c.customActionOutcome === "server-error") {
      timeline.push(event("Day 3 · 09:05", "Custom action", "Downstream server error", "Action fails and retry policy applies.", "error"));
      if (c.fallbackPath) {
        timeline.push(event("Day 3 · 09:07", "Fallback", "Fallback path executed", "Profile follows a designed alternative instead of silently stopping."));
      } else {
        findings.push(
          finding(
            "server-error-no-fallback",
            "high",
            "Server error has no fallback path",
            "A downstream failure becomes a silent journey stop with no designed customer or operational outcome.",
            "Add an alternative path, alert, and reconciliation state for retryable and non-retryable errors.",
            "Fallback",
          ),
        );
      }
    } else if (c.customActionOutcome === "auth-error") {
      timeline.push(event("Day 3 · 09:05", "Custom action", "Authentication error", "The endpoint rejects the request; retrying the same credentials will not fix it.", "error"));
      findings.push(
        finding(
          "auth-error",
          "high",
          "Non-retryable authentication failure",
          "Credential or authorization failures need an operational alert and configuration fix, not blind retries.",
          "Classify 401/403/404 separately from retryable errors and alert the named owner with error code and request ID.",
          "Custom action",
        ),
      );
    }
  } else {
    timeline.push(event("Day 3 · 09:05", "Channel", "No customer send", "Suppression/capping correctly prevents the channel action."));
  }

  if (canSend && c.missingPersonalization) {
    if (c.fallbackContent) {
      timeline.push(event("Day 3 · 09:06", "Content", "Fallback content rendered", "Missing personalization uses designed fallback copy."));
    } else {
      findings.push(
        finding(
          "missing-personalization",
          "high",
          "Missing personalization has no fallback",
          "A polished test profile hides empty, null, stale, and unexpectedly long production values.",
          "Test minimum, maximum, missing, and conflicting profile shapes; review fallback copy as carefully as primary copy.",
          "Content",
        ),
      );
      timeline.push(event("Day 3 · 09:06", "Content", "Broken personalization risk", "Missing value reaches rendering without fallback.", "error"));
    }
  }

  if (c.duplicateEvent && c.reentryAllowed && canSend) {
    duplicateImpacts += 1;
    sends += 1;
    timeline.push(event("Day 3 · 09:08", "Channel", "Second impact from re-entry", "Duplicate event produces another customer-facing action.", "error"));
  }

  if (!c.observabilityIds) {
    findings.push(
      finding(
        "observability-gap",
        "medium",
        "Decision cannot be reconstructed",
        "Without journey version, entry event, identity namespace, action attempt, error code, and request ID, reporting cannot explain the outcome.",
        "Emit and retain identifiers that connect entry, condition, action attempt, downstream result, suppression, and exit.",
        "Observability",
      ),
    );
  }

  timeline.push(
    event(
      "Day 3 · 09:10",
      "Exit",
      sends > 0 ? "Journey exits after action" : "Journey exits without send",
      `Sends: ${sends}; duplicate impacts: ${duplicateImpacts}; suppressed: ${suppressed}.`,
      duplicateImpacts > 0 ? "error" : "ok",
    ),
  );

  const penalty = findings.reduce((sum, item) => sum + SEVERITY_WEIGHT[item.severity], 0);
  const readinessScore = Math.max(0, 100 - penalty);
  const hasCritical = findings.some((item) => item.severity === "critical");
  const verdict = hasCritical || readinessScore < 70 ? "HOLD — do not publish" : readinessScore < 90 ? "CONDITIONAL — fix high risks" : "READY — evidence is coherent";

  const evidence = [
    {
      method: "Simulation",
      proves: "Branch logic with temporary simulated users",
      misses: c.identityShiftDuringWait || c.staleProfileAtDecision ? "Production identity, merge, and freshness" : "Production profile messiness",
      status: c.identityShiftDuringWait || c.staleProfileAtDecision ? "partial" : "pass",
    },
    {
      method: "Test mode",
      proves: "Controlled test-profile branching and delivery mechanics",
      misses: c.consentRevokedDuringWait || c.duplicateEvent ? "Real wait timing, changing consent, duplicate/re-entry composition" : "Real timing and production profile shapes",
      status: c.consentRevokedDuringWait || c.duplicateEvent ? "partial" : "pass",
    },
    {
      method: "Dry run",
      proves: "Production audience volume and branch collapse",
      misses: c.customActionOutcome !== "success" || utilization > 1 ? "Action safety, retries, endpoint behavior, rendering" : "Action and rendering safety",
      status: utilization > 1 ? "fail" : "partial",
    },
    {
      method: "Failure injection",
      proves: "Timeout, retry, fallback, ugly-data, and unknown-outcome behavior",
      misses: findings.length ? `${findings.length} unresolved finding(s) in this scenario` : "Nothing material in this scenario",
      status: hasCritical ? "fail" : findings.length ? "partial" : "pass",
    },
  ];

  return {
    config: c,
    timeline,
    findings: findings.sort((a, b) => SEVERITY_WEIGHT[b.severity] - SEVERITY_WEIGHT[a.severity]),
    metrics: {
      sends,
      duplicateImpacts,
      suppressed,
      downstreamAttempts,
      downstreamAccepted,
      unknownOutcomes,
      capacity,
      utilization,
    },
    readinessScore,
    verdict,
    evidence,
  };
}

export function buildReport(result, presetLabel = "Custom scenario") {
  const lines = [
    `# AJO Journey Failure Simulator — ${presetLabel}`,
    "",
    `Verdict: ${result.verdict}`,
    `Readiness score: ${result.readinessScore}/100`,
    `Sends: ${result.metrics.sends} · Duplicate impacts: ${result.metrics.duplicateImpacts} · Suppressed: ${result.metrics.suppressed}`,
    "",
    "## Findings",
  ];
  if (!result.findings.length) lines.push("- No material findings in this synthetic scenario.");
  for (const item of result.findings) {
    lines.push(`- [${item.severity.toUpperCase()}] ${item.title}: ${item.detail}`);
    lines.push(`  Recommendation: ${item.recommendation}`);
  }
  lines.push("", "## Evidence table");
  for (const row of result.evidence) {
    lines.push(`- ${row.method} (${row.status}): proves ${row.proves}; misses ${row.misses}.`);
  }
  lines.push("", "Synthetic educational model. No Adobe system or customer data was used.");
  return lines.join("\n");
}
