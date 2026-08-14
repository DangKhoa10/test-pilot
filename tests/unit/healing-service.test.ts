import assert from 'node:assert/strict';
import test from 'node:test';

import { HealingService } from '../../src/healer/healing-service';
import type { FailureContext } from '../../src/types/failure';
import type { AutomationHealer, RepairProposal, RepairResult } from '../../src/types/repair';

class CountingHealer implements AutomationHealer {
  readonly providerName = 'test-provider';
  investigations = 0;

  async investigate(failure: FailureContext): Promise<RepairProposal> {
    this.investigations += 1;
    return {
      testId: failure.testId,
      summary: 'Test proposal',
      changes: [
        {
          file: 'src/actions/auth.actions.ts',
          oldBehavior: 'old',
          newBehavior: 'new',
          reason: 'test',
        },
      ],
      requiresReview: true,
    };
  }

  async repair(proposal: RepairProposal): Promise<RepairResult> {
    return {
      testId: proposal.testId,
      applied: false,
      rerun: 'NOT_RUN',
      changedFiles: [],
    };
  }
}

test('blocks BUSINESS_FAIL before any AI provider is called', async () => {
  const healer = new CountingHealer();
  const service = new HealingService(healer, {
    workspaceRoot: process.cwd(),
    repairReportDirectory: 'reports/repairs',
  });
  const failure: FailureContext = {
    testId: 'LOGIN-001',
    title: 'valid login',
    classification: 'BUSINESS_FAIL',
    failure: { message: 'Expected dashboard, received HTTP 500' },
  };

  await assert.rejects(() => service.heal(failure), /not eligible/);
  assert.equal(healer.investigations, 0);
});
