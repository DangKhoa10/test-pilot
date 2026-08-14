import type { FailureContext } from './failure';

export interface RepairChange {
  file: string;
  oldBehavior: string;
  newBehavior: string;
  reason: string;
}

export interface RepairProposal {
  testId: string;
  summary: string;
  changes: RepairChange[];
  requiresReview: boolean;
}

export interface RepairResult {
  testId: string;
  applied: boolean;
  rerun: 'PASS' | 'FAIL' | 'NOT_RUN';
  changedFiles: string[];
  notes?: string;
}

export interface RepairAuditRecord {
  timestamp: string;
  testId: string;
  classification: 'AUTOMATION_FAIL';
  repair: RepairChange;
  rerun: RepairResult['rerun'];
  provider: string;
}

export interface AutomationHealer {
  readonly providerName: string;
  investigate(failure: FailureContext): Promise<RepairProposal>;
  repair(proposal: RepairProposal): Promise<RepairResult>;
}
