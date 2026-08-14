import type { Page, TestInfo } from '@playwright/test';

import type { TestEvidence } from '../types/failure';

export class EvidenceCollector {
  private readonly consoleErrors: string[] = [];
  private readonly failedRequests: string[] = [];

  private readonly onConsole = (message: { type(): string; text(): string }): void => {
    if (message.type() === 'error') {
      this.consoleErrors.push(message.text());
    }
  };

  private readonly onRequestFailed = (request: {
    url(): string;
    failure(): { errorText: string } | null;
  }): void => {
    const reason = request.failure()?.errorText ?? 'Unknown network failure';
    this.failedRequests.push(`${request.url()} - ${reason}`);
  };

  constructor(private readonly page: Page) {
    page.on('console', this.onConsole);
    page.on('requestfailed', this.onRequestFailed);
  }

  snapshot(): TestEvidence {
    return {
      url: this.page.url(),
      consoleErrors: [...this.consoleErrors],
      failedRequests: [...this.failedRequests],
    };
  }

  async attachOnFailure(testInfo: TestInfo): Promise<void> {
    if (testInfo.status === testInfo.expectedStatus) {
      return;
    }

    await testInfo.attach('failure-evidence', {
      body: Buffer.from(JSON.stringify(this.snapshot(), null, 2), 'utf8'),
      contentType: 'application/json',
    });
  }

  dispose(): void {
    this.page.off('console', this.onConsole);
    this.page.off('requestfailed', this.onRequestFailed);
  }
}
