![AJO Journey Failure Simulator](assets/banner.svg)

# AJO Journey Failure Simulator

**Project context:** Credit One Bank · Aug 2024–Nov 2026. Company named as project context only. Patterns from that project work, rebuilt here as a synthetic system — the simulator itself was not used in the project; no client data/official endorsement.

[![CI](https://github.com/prathistgowda/ajo-journey-failure-simulator/actions/workflows/ci.yml/badge.svg)](https://github.com/prathistgowda/ajo-journey-failure-simulator/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open-0ea5e9?style=flat-square)](https://prathistgowda.github.io/ajo-journey-failure-simulator/)
[![Release](https://img.shields.io/badge/Release-v1.0.0-a78bfa?style=flat-square)](https://github.com/prathistgowda/ajo-journey-failure-simulator/releases/tag/v1.0.0)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)
[![JavaScript](https://img.shields.io/badge/JavaScript-No%20dependencies-f7df1e?style=flat-square&logo=javascript&logoColor=111827)](package.json)
[![Synthetic](https://img.shields.io/badge/Data-Synthetic%20only-a78bfa?style=flat-square)](#limitations--boundaries)

| Live demo | Repository | Tests | Docs |
|---|---|---|---|
| [Open simulator](https://prathistgowda.github.io/ajo-journey-failure-simulator/) | [GitHub](https://github.com/prathistgowda/ajo-journey-failure-simulator) | 6 tests · `npm test` | [Architecture](docs/architecture.md) · [Scenarios](docs/scenarios.md) · [Learning notes](docs/learning-notes.md) |

![AJO Journey Failure Simulator social preview](assets/social-preview.jpg)

## Demo

![AJO Journey Failure Simulator animated demo: problem, engine checks, verdict and evidence](assets/demo.gif)

## What it proves

- AJO publish/hold evidence beyond Simulation, Test mode, and Dry run
- Consent as live state during waits, branches, retries, and channel switches
- Custom-action timeout-after-accept, idempotency, fallback, and unknown outcomes
- Re-entrance, duplicate events, capping, endpoint saturation, ugly-data rendering
- CJA reconciliation identifiers and observability gaps

> Synthetic educational model only. No Adobe org, client code, customer data, fake metrics, or claimed production execution.

> Your journey passed testing. Production will still break it — unless identity, timing, consent, retries, volume, fallback, and observability are proven as a composition.

An interactive, synthetic simulator for Adobe Journey Optimizer (AJO) production-readiness thinking. It models how individually reasonable journey conditions combine into customer-impacting failures: identity changing during a wait, consent revoked after entry, duplicate events re-entering, custom actions timing out after acceptance, frequency caps consumed by other journeys, downstream capacity collapse, missing personalization, and decisions that cannot be reconstructed from reporting.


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

## Production-readiness coverage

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

## Limitations / boundaries

This is an educational synthetic model. It does **not** connect to Adobe Experience Platform, does not use customer or client data, and does not reproduce Adobe's internal execution semantics. Guardrails, retry behavior, validation methods, and journey properties should always be verified against current Adobe Experience League documentation for the org and product version in use.

## Roadmap

- [x] Identity Graph Breakpoint Simulator
- [x] XDM Ingestion Contract Validator
- [ ] Consent Propagation & Suppression Proof Engine
- [ ] CJA Fallout Reconciliation
- [ ] SFMC-to-AJO Migration Analyzer
- [ ] Import/export scenario packs
- [x] Repository banner and architecture documentation

## Interview talking points

- Simulation, Test mode, and Dry run answer different questions; none alone proves production readiness.
- The dangerous case is composition: identity shift + consent change + duplicate re-entry + timeout retry.
- Custom actions need an explicit contract: idempotency key, timeout classification, retry policy, fallback, and unknown-outcome handling.
- Frequency caps and suppression must be evaluated as close to send as the design allows, not only at entry.
- Evidence should reconcile journey entry, sends, suppression, downstream attempts, and CJA outcomes.

## Companion projects

- [Identity Graph Breakpoint Simulator](https://github.com/prathistgowda/identity-graph-breakpoint-simulator) · [Live demo](https://prathistgowda.github.io/identity-graph-breakpoint-simulator/)
- [XDM Ingestion Contract Validator](https://github.com/prathistgowda/xdm-ingestion-contract-validator) · [Live demo](https://prathistgowda.github.io/xdm-ingestion-contract-validator/)
- [Consent Propagation & Suppression Proof Engine](https://github.com/prathistgowda/consent-propagation-suppression-proof-engine) · [Live demo](https://prathistgowda.github.io/consent-propagation-suppression-proof-engine/)
- [Portfolio](https://github.com/prathistgowda/prathistgowda.github.io) · [Live site](https://prathistgowda.github.io/)
- [Project board](https://github.com/users/prathistgowda/projects/1) — flagship status + roadmap

## Author

**Prathist Gowda Ashwath Narayana** — AJO/CJA/AEP Developer, Adobe Certified Expert (AJO & CJA).  
[LinkedIn](https://www.linkedin.com/in/prathist) · [Medium](https://medium.com/@prathist) · [Substack](https://prathist.substack.com/)

## License

MIT. Synthetic examples only; no client code or customer data.


## Expert decision brief

- **Decision:** Publish or hold — never publish on a green canvas alone.
- **Failure seam:** Consent revokes during a wait while a custom action times out after accept and a duplicate re-enters: three correct nodes, one wrong send.
- **Proof to demand:** Idempotency key on every custom-action call; pre-send consent re-check after waits/retries; journey-step + message-feedback + suppression counts reconciled in CJA; volume/capacity evidence beyond Test mode.
- **Hold / rollback trigger:** Any duplicate send, suppression miss, or missing observability identifier. Rollback stays the previous journey version, not a hot-fix in production.

Synthetic, deterministic proof only — verify product behaviour against current Adobe Experience League documentation and sandbox evidence before applying to a live org.

## Resume skill mapping

AJO event/audience-qualification journeys, decision splits, deduplication, fatigue/suppression, custom actions, Test Mode/Dry Run validation, and CJA waterfall reconciliation — the resume's overlapping-entry and launch-defect prevention work, modelled synthetically.

Credit One Bank is named as project context only; no client data is published here, examples are synthetic and labelled.
