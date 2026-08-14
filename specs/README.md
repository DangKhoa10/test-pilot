# Business specifications

This directory is the business source of truth. A specification describes intent and expected outcomes independently from Playwright and the current UI.

Allowed content:

- business goals, preconditions, logical steps and expected outcomes;
- symbolic test-data references such as `VALID_USER`;
- stable requirement IDs.

Forbidden content:

- CSS selectors, XPath, DOM paths or generated class names;
- accessible names used only by the current UI;
- retries, timeouts or Playwright implementation details.

Changing a UI must not change a specification when the business requirement is unchanged. A specification can be changed only when the user explicitly approves a business change.

Specs are grouped by domain and validated against `specs/schema/business-spec.schema.json` before their linked tests run.
