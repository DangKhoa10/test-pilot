import type { FailureStatus, SerializedFailure, TestEvidence } from './failure';

export interface StructuredTestResult {
  testId: string;
  title: string;
  project: string;
  status: FailureStatus;
  durationMs: number;
  expected?: string;
  actual?: string;
  evidence?: TestEvidence;
  failure?: SerializedFailure;
  classificationReason?: string;
  completedAt: string;
}

export interface TestRunResult {
  schemaVersion: 1;
  generatedAt: string;
  results: StructuredTestResult[];
  summary: Record<FailureStatus, number>;
}
