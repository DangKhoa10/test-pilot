import { test, expect } from '../../src/fixtures/app.fixture';

test('@smoke @regression architecture exposes typed application actions', async ({ app }) => {
  expect(app.auth).toBeDefined();
});
