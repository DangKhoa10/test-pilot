import assert from 'node:assert/strict';
import test from 'node:test';

import { parseBusinessSpec } from '../../src/specs/load-business-spec';

const validSpec = `
id: LOGIN-001
feature: authentication
title: Login successfully
goal: A valid user can authenticate.
preconditions:
  - The user is signed out.
testData:
  account: VALID_USER
steps:
  - Open the login experience.
  - Authenticate with the valid account.
expected:
  - The user is authenticated.
`;

test('parses a UI-independent business specification', () => {
  const spec = parseBusinessSpec(validSpec);

  assert.equal(spec.id, 'LOGIN-001');
  assert.deepEqual(spec.testData, { account: 'VALID_USER' });
  assert.deepEqual(spec.expected, ['The user is authenticated.']);
});

test('rejects Playwright implementation details in business specifications', () => {
  assert.throws(
    () => parseBusinessSpec(validSpec.replace('Open the login experience.', 'Use getByTestId auth.submit.')),
    /must not contain selectors/i,
  );
});

test('rejects malformed requirement ids', () => {
  assert.throws(() => parseBusinessSpec(validSpec.replace('LOGIN-001', 'login-one')), /Invalid business spec id/);
});
