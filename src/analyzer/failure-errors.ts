import type { FailureStatus } from '../types/failure';

export abstract class ClassifiedFailure extends Error {
  abstract readonly classification: Exclude<FailureStatus, 'PASS' | 'UNKNOWN_FAIL'>;

  protected constructor(message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = new.target.name;
  }
}

export class BusinessFailure extends ClassifiedFailure {
  readonly classification = 'BUSINESS_FAIL' as const;

  constructor(
    message: string,
    readonly expected: string,
    readonly actual: string,
    cause?: unknown,
  ) {
    super(message, cause);
  }
}

export class AutomationFailure extends ClassifiedFailure {
  readonly classification = 'AUTOMATION_FAIL' as const;

  constructor(
    message: string,
    readonly actionModule: string,
    cause?: unknown,
  ) {
    super(message, cause);
  }
}

export class InfraFailure extends ClassifiedFailure {
  readonly classification = 'INFRA_FAIL' as const;

  constructor(message: string, cause?: unknown) {
    super(message, cause);
  }
}
