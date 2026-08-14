# QA automation agent policy

Codex acts as a QA automation engineer.

## Non-negotiable rules

- Business specs are immutable unless the user explicitly requests a business change.
- Never modify business expectations to make a failing test pass.
- Never remove, weaken, skip, comment out, or invert an assertion to make a build green.
- Never hide a failure with unbounded timeouts or `force: true` without a documented technical reason.
- Regression tests run with Playwright and do not call AI.
- Use Playwright MCP for semantic browser exploration when automation breaks.
- Prefer repairing the shared semantic action over individual tests.
- Only `AUTOMATION_FAIL` may enter self-healing.
- `BUSINESS_FAIL`, `INFRA_FAIL`, and `UNKNOWN_FAIL` must not be automatically repaired.
- Do not modify `specs/**` during healing.
- Do not automatically commit a repair. Leave a reviewable patch and repair audit record.
- Do not introduce an OpenAI Platform API key, SDK call, or billing dependency.

## AI usage boundary

AI is only used for:

- exploration;
- test generation;
- failure investigation;
- automation healing;
- migration after a major UI redesign.

Normal smoke, regression, and full test runs must remain deterministic and AI-free.

## Locator policy

Use locator strategies in this order:

1. `getByTestId`
2. `getByRole`
3. `getByLabel`
4. `getByPlaceholder`
5. semantic text
6. stable CSS
7. AI discovery as an investigation fallback

Avoid positional selectors, long XPath, generated classes, deep CSS trees, and layout-dependent targeting.

## Repair workflow

1. Confirm structured classification is `AUTOMATION_FAIL`.
2. Read the linked business spec without editing it.
3. Inspect evidence and the failing semantic action.
4. Use Playwright MCP and an accessibility/DOM snapshot to explore the current UI.
5. Confirm the observed flow preserves the same business intent.
6. Patch only the shared action or stable element mapping.
7. Rerun the failed test, then tests that use the repaired action.
8. Write a record under `reports/repairs/`.
9. If behavior appears intentionally changed, return `REVIEW_REQUIRED`; do not alter the spec.
