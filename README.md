# Maintainable Playwright automation architecture

This repository contains the foundation for a business-first Playwright suite. It deliberately separates stable requirements from UI implementation and places a hard safety gate in front of automation healing.

The current milestone is the architecture foundation. It does not invent Login behavior or credentials while no application contract is available.

## Architecture

```text
Business YAML specs (immutable requirement)
              ↓
Playwright scenarios linked by requirement ID
              ↓
ApplicationActions → domain semantic actions
              ↓
Playwright browser runner
              ↓
EvidenceCollector + StructuredReporter
              ↓
FailureAnalyzer
   ├─ BUSINESS_FAIL   → report; never heal
   ├─ AUTOMATION_FAIL → eligible for Codex + Playwright MCP investigation
   ├─ INFRA_FAIL      → environment report
   └─ UNKNOWN_FAIL    → human investigation
```

The framework uses typed error boundaries as its strongest evidence:

- business assertions throw `BusinessFailure`;
- UI mapping operations inside semantic actions throw `AutomationFailure`;
- explicit environment failures throw `InfraFailure`;
- ambiguous failures stay `UNKNOWN_FAIL` instead of being guessed.

## Directory responsibilities

- `specs/`: UI-independent business source of truth.
- `src/actions/`: shared domain interactions and the only normal home for locators.
- `src/assertions/`: explicit business assertion boundary.
- `src/fixtures/`: typed Playwright app and evidence fixtures.
- `src/analyzer/`: conservative typed failure classification.
- `src/reporters/`: structured JSON result generation.
- `src/healer/`: provider-neutral interface, policy gate and repair audit.
- `tests/unit/`: architecture and safety tests; not collected by Playwright.
- `tests/architecture/`: executable runner smoke test until reference features are added.
- `reports/`: generated evidence, results and repair records.

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and provide values only when a real AUT is connected. Never commit `.env`.

Browser binaries are needed once real browser scenarios are implemented:

```bash
npx playwright install chromium
```

## Commands

```bash
npm run typecheck
npm run test:unit
npm run test:smoke
npm run test:regression
npm run test:full
npm run test:failed
npm run test:heal
npm run test:migrate
```

`test:smoke`, `test:regression`, and `test:full` are deterministic Playwright runs and do not invoke AI.

`test:heal` reads `reports/results/test-results.json` and admits only `AUTOMATION_FAIL`. In this foundation milestone it prepares the eligible failure context; the actual repair is intentionally performed from an authenticated Codex task where Playwright MCP is available. It never falls back to the OpenAI Platform API.

`test:migrate` is an extension point, not an automatic migration. A redesign requires explicit human-approved scope and browser exploration.

## Adding a feature

1. Agree on business behavior and create one YAML spec per requirement ID.
2. Add or extend a domain action under `src/actions/`.
3. Add scenarios whose titles contain the requirement ID.
4. Put assertions inside `expectBusinessOutcome` with explicit expected and actual descriptions.
5. Tag the scenario with `@smoke` and/or `@regression`.
6. Run typecheck, unit tests and the relevant Playwright tests.

Do not place locators in specs. Avoid locators in scenarios; repair the shared semantic action when UI structure changes.

## Healing safety model

`AutomationHealer` is provider-neutral. A future Codex, Claude, Gemini, local-model or other adapter can implement it without changing specs, scenarios, actions, runner, or analyzer.

Before a provider is called, `HealingService` rejects every classification except `AUTOMATION_FAIL`. Before a proposal can be applied, `assertRepairAllowed` restricts automatic edits to `src/actions/`. This is defense in depth; `AGENTS.md` also forbids expectation changes, skipped tests, assertion removal, and automatic commits.

For a UI rename such as **Sign in → Continue**, the intended workflow is:

```text
locator failure in AuthActions
→ AutomationFailure
→ AUTOMATION_FAIL
→ Codex task uses Playwright MCP DOM/accessibility inspection
→ patch src/actions/auth.actions.ts
→ rerun failed requirement and related authentication scenarios
→ write reports/repairs/*.json
```

If interaction succeeds but the server returns 500 instead of the required authenticated outcome, the assertion produces `BUSINESS_FAIL`. The provider is never called and the expectation remains unchanged.

## Current limitation and next milestone

No AUT URL or approved Login contract exists in this repository. The next milestone should add `LOGIN-001` through `LOGIN-004` only after confirming the exact expected outcomes, route and test-data contract, or after explicitly choosing a deterministic local demo application.
