# AJO Journey Failure Simulator

> Your journey passed testing. Production will still break it — unless identity, timing, consent, retries, volume, fallback, and observability are proven as a composition.

An interactive, synthetic simulator for Adobe Journey Optimizer (AJO) production-readiness thinking. It models how individually reasonable journey conditions combine into customer-impacting failures: identity changing during a wait, consent revoked after entry, duplicate events re-entering, custom actions timing out after acceptance, frequency caps consumed by other journeys, downstream capacity collapse, missing personalization, and decisions that cannot be reconstructed from reporting.

**Live demo:** add the GitHub Pages URL after publishing.  
**Companion article:** [Your AJO Journey Passed Testing. Production Will Still Break It.](https://medium.com/@prathist/your-ajo-journey-passed-testing-production-will-still-break-it-34b1eb027b0a)

## Why this exists

Adobe Journey Optimizer provides Simulation, Test mode, and Dry run. Each answers a different question:

| Method | Proves | Does not prove |
|---|---|---|
| Simulation | Branch logic with temporary simulated users | Production identity, merge, freshness |
| Test mode | Controlled test-profile branching and delivery mechanics | Real wait timing and production profile messiness |
| Dry run | Production audience volume and branch collapse | Action safety, retries, endpoint behavior, rendering |

Passing all three is a floor, not a ceiling. This project adds the missing layer: **failure injection and evidence**.

## Scenarios

- **Happy path** — clean identity, consent, action, content, and capacity.
- **Maya: composition failure** — device identity becomes known during a 3-day wait, consent is revoked, a duplicate event arrives, and the custom action times out after acceptance.
- **Consent trap** — entry eligibility is correct, but permission changes during the wait.
- **Timeout duplicate** — downstream accepts, caller times out, retry repeats customer impact without idempotency.
- **Volume collapse** — audience scale exceeds downstream endpoint capacity.
- **Ugly data** — missing personalization and stale profile values reach rendering.

Every scenario produces:

- readiness score and publish/hold verdict;
- journey composition view;
- customer sends, duplicate impacts, suppression, downstream attempts, unknown outcomes, and endpoint utilization;
- severity-ranked findings with fixes;
- event timeline;
- Simulation / Test mode / Dry run / failure-injection evidence table;
- copyable evidence report and downloadable JSON.

## Run locally

No dependencies are required.

```bash
npm test
npm start
```

Then open <http://localhost:4173>.

You can also open `index.html` through any static file server. The simulation engine is a pure JavaScript module and is tested with Node's built-in test runner.

## Architecture

```text
index.html          Accessible single-page interface
src/app.js          UI state, presets, rendering, report export
src/engine.js       Deterministic simulation engine and evidence model
src/styles.css      Responsive dark UI
tests/              Node test-runner coverage for critical scenarios
docs/               Architecture, scenario design, and learning notes
```

The engine is intentionally deterministic: the same configuration always produces the same timeline, findings, metrics, and verdict. That makes scenarios reviewable in interviews, design reviews, and regression tests.

See [docs/architecture.md](docs/architecture.md) and [docs/scenarios.md](docs/scenarios.md).

## What this proves

- AJO production-readiness design beyond canvas validation
- Identity namespace and merge-timing awareness
- Consent as live state, not an entry snapshot
- Re-entrance and duplicate-event reasoning
- Custom-action contracts: idempotency, timeout-after-accept, retry classification, fallback
- Fatigue/capping at send time
- Dry-run volume versus downstream capacity
- Ugly-data content fallback
- Observability and CJA reconciliation identifiers
- Evidence-based publish/hold decisions

## Boundaries

This is an educational synthetic model. It does **not** connect to Adobe Experience Platform, does not use customer or client data, and does not reproduce Adobe's internal execution semantics. Guardrails, retry behavior, validation methods, and journey properties should always be verified against current Adobe Experience League documentation for the org and product version in use.

## Roadmap

- [ ] Identity Graph Breakpoint Simulator
- [ ] XDM Ingestion Contract Validator
- [ ] Consent Propagation & Suppression Proof Engine
- [ ] CJA Fallout Reconciliation
- [ ] SFMC-to-AJO Migration Analyzer
- [ ] Import/export scenario packs
- [ ] Screenshot and architecture diagram for the repository landing page

## Author

**Prathist Gowda Ashwath Narayana** — AJO/CJA/AEP Developer, Adobe Certified Expert (AJO & CJA).  
[LinkedIn](https://www.linkedin.com/in/prathist) · [Medium](https://medium.com/@prathist) · [Substack](https://prathist.substack.com/)

## License

MIT. Synthetic examples only; no client code or customer data.
