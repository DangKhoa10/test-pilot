import { test as base } from '@playwright/test';

import { ApplicationActions } from '../actions/application.actions';
import { EvidenceCollector } from './evidence';

interface AppFixtures {
  app: ApplicationActions;
  evidence: EvidenceCollector;
}

export const test = base.extend<AppFixtures>({
  evidence: async ({ page }, use, testInfo) => {
    const evidence = new EvidenceCollector(page);
    await use(evidence);
    await evidence.attachOnFailure(testInfo);
    evidence.dispose();
  },

  app: async ({ page, evidence: _evidence }, use) => {
    await use(new ApplicationActions(page));
  },
});

export { expect } from '@playwright/test';
