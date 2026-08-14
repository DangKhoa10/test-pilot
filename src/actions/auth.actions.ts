import type { Page } from '@playwright/test';

import { SemanticAction } from './semantic-action';

/**
 * Authentication domain boundary.
 *
 * Login behavior is intentionally added only after the real business contract
 * and AUT are available. UI locators for authentication belong in this module,
 * never in business specs or individual tests.
 */
export class AuthActions extends SemanticAction {
  constructor(page: Page) {
    super(page, 'src/actions/auth.actions.ts');
  }
}
