# Scenario design

## Maya: composition failure

Maya enters on a device identity, becomes known during a three-day wait, unsubscribes on day two, a duplicate event arrives out of order, and the custom action times out after the downstream system accepted it.

No single defect explains the outcome. The failure is the composition:

`identity shift + stale decision + consent change + duplicate re-entry + timeout retry + no idempotency + no fallback + weak observability`

That is the central thesis of the project: production defects are usually composition defects.

## Decision rule

Do not publish until, for each claim, the team can answer:

1. Which method proved it?
2. With which profile shape?
3. At which timing?
4. What remains unproven?
5. Who accepted the residual risk?

If the answer is only “test mode passed,” the evidence record is unfinished.
