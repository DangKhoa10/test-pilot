export const failureStatuses = [
  'PASS',
  'BUSINESS_FAIL',
  'AUTOMATION_FAIL',
  'INFRA_FAIL',
  'UNKNOWN_FAIL',
] as const;

export type FailureStatus = (typeof failureStatuses)[number];

export type FailurePhase =
  | 'business-assertion'
  | 'semantic-action'
  | 'test-setup'
  | 'test-teardown'
  | 'unknown';

export interface SerializedFailure {
  name?: string;
  message: string;
  stack?: string;
}

export interface FailureContext {
  testId: string;
  title: string;
  classification: FailureStatus;
  failure: SerializedFailure;
  expected?: string;
  actual?: string;
  actionModule?: string;
  evidence?: TestEvidence;
}

export interface TestEvidence {
  screenshot?: string;
  trace?: string;
  video?: string;
  url?: string;
  consoleErrors?: string[];
  failedRequests?: string[];
  attachments?: string[];
}

export interface ClassificationDecision {
  status: FailureStatus;
  reason: string;
  confidence: 'high' | 'medium' | 'low';
  selfHealingAllowed: boolean;
}
