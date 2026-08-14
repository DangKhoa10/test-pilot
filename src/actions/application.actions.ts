import type { Page } from '@playwright/test';

import { AuthActions } from './auth.actions';

export class ApplicationActions {
  readonly auth: AuthActions;

  constructor(page: Page) {
    this.auth = new AuthActions(page);
  }
}
