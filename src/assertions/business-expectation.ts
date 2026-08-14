import { BusinessFailure } from '../analyzer/failure-errors';

export interface BusinessExpectation {
  expected: string;
  actual: string;
  verify: () => Promise<void> | void;
}

export async function expectBusinessOutcome(expectation: BusinessExpectation): Promise<void> {
  try {
    await expectation.verify();
  } catch (error) {
    throw new BusinessFailure(
      `Business expectation was not met: ${expectation.expected}`,
      expectation.expected,
      expectation.actual,
      error,
    );
  }
}
