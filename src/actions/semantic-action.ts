import type { Page } from '@playwright/test';

import { AutomationFailure, ClassifiedFailure } from '../analyzer/failure-errors';

export abstract class SemanticAction {
  protected constructor(
    protected readonly page: Page,
    private readonly modulePath: string,
  ) {}

  protected async perform<T>(intent: string, operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof ClassifiedFailure) {
        throw error;
      }

      throw new AutomationFailure(
        `Semantic action failed while attempting to: ${intent}`,
        this.modulePath,
        error,
      );
    }
  }
}
