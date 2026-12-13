# Architecture

## Design goal

Make AJO production failure modes inspectable without an Adobe org, customer data, or nondeterministic behavior.

## Layers

1. **Configuration** — production conditions selected by the user or loaded from a preset.
2. **Simulation engine** (`src/engine.js`) — pure deterministic function:
   - normalizes unsafe numeric/select inputs;
   - builds a chronological timeline;
   - evaluates identity, consent, freshness, re-entrance, fatigue, capacity, action outcome, content, and observability;
   - emits severity-ranked findings with recommendations;
   - calculates customer-impact metrics and readiness score;
   - builds the Simulation / Test mode / Dry run / failure-injection evidence table.
3. **Interface** (`src/app.js`) — preset loading, form state, rendering, copyable report, JSON export.
4. **Tests** (`tests/engine.test.js`) — regression coverage for the scenarios that must never silently change meaning.

## Why deterministic?

A portfolio simulator should behave like a design-review artifact: same inputs, same evidence, same verdict. Determinism also allows future scenario packs to be versioned and compared when Adobe guardrails or journey design assumptions change.

## Scoring

Findings carry severity weights: critical 28, high 18, medium 10, low 4. Any critical finding forces a HOLD verdict. The score is a communication aid, not a statistical risk model.

## Extension points

- Add a scenario preset in `PRESETS`.
- Add a failure rule in `simulate()` with timeline event, finding, recommendation, and node.
- Add a regression test before changing scoring or verdict semantics.
- Keep all examples synthetic and industry-neutral.
