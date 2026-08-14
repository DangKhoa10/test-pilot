import { relative, resolve, sep } from 'node:path';

import type { FailureContext } from '../types/failure';
import type { RepairProposal } from '../types/repair';

export class RepairPolicyViolation extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RepairPolicyViolation';
  }
}

function normalizeWorkspacePath(workspaceRoot: string, candidate: string): string {
  const absolute = resolve(workspaceRoot, candidate);
  const workspaceRelative = relative(workspaceRoot, absolute);

  if (workspaceRelative.startsWith(`..${sep}`) || workspaceRelative === '..') {
    throw new RepairPolicyViolation(`Repair target escapes the workspace: ${candidate}`);
  }

  return workspaceRelative.split(sep).join('/');
}

export function assertRepairAllowed(
  workspaceRoot: string,
  failure: FailureContext,
  proposal: RepairProposal,
): void {
  if (failure.classification !== 'AUTOMATION_FAIL') {
    throw new RepairPolicyViolation(
      `Self-healing is forbidden for ${failure.classification}; only AUTOMATION_FAIL is eligible.`,
    );
  }

  if (proposal.testId !== failure.testId) {
    throw new RepairPolicyViolation('Repair proposal testId does not match the failure context.');
  }

  if (proposal.changes.length === 0) {
    throw new RepairPolicyViolation('Repair proposal must contain at least one reviewable change.');
  }

  for (const change of proposal.changes) {
    const target = normalizeWorkspacePath(workspaceRoot, change.file);
    if (!target.startsWith('src/actions/')) {
      throw new RepairPolicyViolation(
        `Automatic repair may only modify semantic actions; rejected target: ${target}`,
      );
    }
  }
}
