import assert from 'node:assert/strict';
import test from 'node:test';

import { assertRepairAllowed, RepairPolicyViolation } from '../../src/healer/repair-policy';
import type { FailureContext } from '../../src/types/failure';
import type { RepairProposal } from '../../src/types/repair';

function failure(classification: FailureContext['classification']): FailureContext {
  return {
    testId: 'LOGIN-001',
    title: 'valid login',
    classification,
    failure: { message: 'button not found' },
  };
}

const safeProposal: RepairProposal = {
  testId: 'LOGIN-001',
  summary: 'Update the shared login interaction.',
  changes: [
    {
      file: 'src/actions/auth.actions.ts',
      oldBehavior: 'Activate Sign in',
      newBehavior: 'Activate Continue',
      reason: 'The accessible name changed while the business intent stayed stable.',
    },
  ],
  requiresReview: true,
};

test('allows a semantic-action repair for AUTOMATION_FAIL', () => {
  assert.doesNotThrow(() => assertRepairAllowed(process.cwd(), failure('AUTOMATION_FAIL'), safeProposal));
});

test('forbids healing a business failure', () => {
  assert.throws(
    () => assertRepairAllowed(process.cwd(), failure('BUSINESS_FAIL'), safeProposal),
    RepairPolicyViolation,
  );
});

test('forbids changing specs or test expectations', () => {
  const unsafe: RepairProposal = {
    ...safeProposal,
    changes: [{ ...safeProposal.changes[0]!, file: 'specs/auth/LOGIN-001.yaml' }],
  };

  assert.throws(
    () => assertRepairAllowed(process.cwd(), failure('AUTOMATION_FAIL'), unsafe),
    /only modify semantic actions/i,
  );
});

test('forbids paths outside the workspace', () => {
  const unsafe: RepairProposal = {
    ...safeProposal,
    changes: [{ ...safeProposal.changes[0]!, file: '../outside.ts' }],
  };

  assert.throws(
    () => assertRepairAllowed(process.cwd(), failure('AUTOMATION_FAIL'), unsafe),
    /escapes the workspace/i,
  );
});
