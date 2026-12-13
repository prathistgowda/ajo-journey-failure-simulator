# Learning notes — explain this project in an interview

## 60-second explanation

“I built a synthetic AJO Journey Failure Simulator because Simulation, Test mode, and Dry run each prove different things, and none proves production composition. The simulator injects identity shift, consent revocation during a wait, duplicate re-entry, stale profile data, custom-action timeout-after-accept, missing idempotency, cap consumption, endpoint saturation, ugly personalization data, and observability gaps. It produces a timeline, severity-ranked findings, customer-impact metrics, an evidence table, and a publish-or-hold verdict. The engine is deterministic and unit-tested, so scenarios can be reviewed like design artifacts.”

## Concepts to be able to explain

- Why entry eligibility is a snapshot but permission is live state.
- Why timeout-after-accept is an unknown outcome, not a clean failure.
- Why an idempotency key must be a stable business key, not a random retry ID.
- Why re-entrance must distinguish a genuine new opportunity from duplicate delivery.
- Why Dry run proves scale but bypasses action safety.
- Why cap checks belong immediately before send.
- Which identifiers connect entry, condition, action attempt, downstream result, suppression, and exit for CJA reconciliation.
- Why the model is synthetic and does not claim Adobe internal semantics.

## Honest boundary

This project demonstrates design and failure-mode reasoning. It does not claim production Adobe org access, client data, or measured client outcomes.
