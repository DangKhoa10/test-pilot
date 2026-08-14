import assert from 'node:assert/strict';
import test from 'node:test';

import { analyzeFailure } from '../../src/analyzer/failure-analyzer';
import {
  AutomationFailure,
  BusinessFailure,
  InfraFailure,
} from '../../src/analyzer/failure-errors';

test('classifies explicit business failures and forbids healing', () => {
  const result = analyzeFailure({
    error: new BusinessFailure('Dashboard was not shown', 'Authenticated dashboard', 'HTTP 500'),
  });

  assert.equal(result.status, 'BUSINESS_FAIL');
  assert.equal(result.selfHealingAllowed, false);
  assert.equal(result.confidence, 'high');
});

test('classifies explicit semantic action failures as automation failures', () => {
  const result = analyzeFailure({
    error: new AutomationFailure('Cannot submit login form', 'src/actions/auth.actions.ts'),
  });

  assert.equal(result.status, 'AUTOMATION_FAIL');
  assert.equal(result.selfHealingAllowed, true);
});

test('classifies explicit and recognizable infrastructure failures', () => {
  assert.equal(analyzeFailure({ error: new InfraFailure('Environment is down') }).status, 'INFRA_FAIL');
  assert.equal(analyzeFailure({ error: new Error('connect ECONNREFUSED 127.0.0.1') }).status, 'INFRA_FAIL');
});

test('uses the semantic boundary only for locator-shaped errors', () => {
  const result = analyzeFailure({
    error: new Error('waiting for getByRole button timed out'),
    phase: 'semantic-action',
  });

  assert.equal(result.status, 'AUTOMATION_FAIL');
  assert.equal(result.confidence, 'medium');
});

test('does not guess when evidence is ambiguous', () => {
  const result = analyzeFailure({ error: new Error('Something unexpected happened') });

  assert.equal(result.status, 'UNKNOWN_FAIL');
  assert.equal(result.selfHealingAllowed, false);
});
