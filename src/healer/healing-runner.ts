import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import type { FailureContext } from '../types/failure';
import type { TestRunResult } from '../types/test-result';

async function main(): Promise<void> {
  const resultPath = resolve('reports/results/test-results.json');
  let run: TestRunResult;

  try {
    run = JSON.parse(await readFile(resultPath, 'utf8')) as TestRunResult;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.log(`No structured test result is available for healing: ${reason}`);
    return;
  }

  const candidates: FailureContext[] = run.results
    .filter((result) => result.status === 'AUTOMATION_FAIL' && result.failure)
    .map((result) => ({
      testId: result.testId,
      title: result.title,
      classification: 'AUTOMATION_FAIL',
      failure: result.failure!,
      ...(result.expected ? { expected: result.expected } : {}),
      ...(result.actual ? { actual: result.actual } : {}),
      ...(result.evidence ? { evidence: result.evidence } : {}),
    }));

  if (candidates.length === 0) {
    console.log('No AUTOMATION_FAIL results are eligible for healing.');
    return;
  }

  console.log(
    `${candidates.length} failure(s) passed the classification gate. ` +
      'Run the Codex healing workflow from an authenticated Codex task so Playwright MCP can explore the AUT.',
  );
  console.log(JSON.stringify(candidates, null, 2));
}

void main();
