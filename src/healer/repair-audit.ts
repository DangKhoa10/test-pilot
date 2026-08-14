import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import type { RepairAuditRecord, RepairProposal, RepairResult } from '../types/repair';

function safeSegment(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]/g, '_');
}

export async function writeRepairAudit(
  reportDirectory: string,
  provider: string,
  proposal: RepairProposal,
  result: RepairResult,
): Promise<string[]> {
  await mkdir(reportDirectory, { recursive: true });
  const written: string[] = [];

  for (const [index, change] of proposal.changes.entries()) {
    const record: RepairAuditRecord = {
      timestamp: new Date().toISOString(),
      testId: proposal.testId,
      classification: 'AUTOMATION_FAIL',
      repair: change,
      rerun: result.rerun,
      provider,
    };
    const outputPath = join(
      reportDirectory,
      `${safeSegment(proposal.testId)}-${Date.now()}-${index + 1}.json`,
    );
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
    written.push(outputPath);
  }

  return written;
}
