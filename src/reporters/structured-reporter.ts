import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import type {
  FullConfig,
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

import { analyzeFailure, serializeFailure } from '../analyzer/failure-analyzer';
import type { FailureStatus, TestEvidence } from '../types/failure';
import type { StructuredTestResult, TestRunResult } from '../types/test-result';

interface StructuredReporterOptions {
  outputFile?: string;
}

function testIdFrom(test: TestCase): string {
  const annotation = test.annotations.find((item) => item.type === 'testId')?.description;
  const titleMatch = /\b([A-Z][A-Z0-9_-]+-[0-9]{3,})\b/.exec(test.title);
  return annotation ?? titleMatch?.[1] ?? test.id;
}

function annotation(test: TestCase, type: string): string | undefined {
  return test.annotations.find((item) => item.type === type)?.description;
}

function evidenceFrom(result: TestResult): TestEvidence | undefined {
  const attachments = result.attachments.flatMap((item) => (item.path ? [item.path] : []));
  const evidenceAttachment = result.attachments.find(
    (item) => item.name === 'failure-evidence' && item.body,
  );
  let collected: TestEvidence = {};

  if (evidenceAttachment?.body) {
    try {
      collected = JSON.parse(evidenceAttachment.body.toString('utf8')) as TestEvidence;
    } catch {
      collected = {};
    }
  }

  const screenshot = result.attachments.find(
    (item) => item.contentType.startsWith('image/') && item.path,
  )?.path;
  const trace = result.attachments.find((item) => item.name === 'trace' && item.path)?.path;
  const video = result.attachments.find((item) => item.contentType.startsWith('video/') && item.path)?.path;

  const evidence: TestEvidence = {
    ...collected,
    ...(screenshot ? { screenshot } : {}),
    ...(trace ? { trace } : {}),
    ...(video ? { video } : {}),
    ...(attachments.length > 0 ? { attachments } : {}),
  };

  return Object.keys(evidence).length > 0 ? evidence : undefined;
}

function emptySummary(): Record<FailureStatus, number> {
  return {
    PASS: 0,
    BUSINESS_FAIL: 0,
    AUTOMATION_FAIL: 0,
    INFRA_FAIL: 0,
    UNKNOWN_FAIL: 0,
  };
}

export default class StructuredReporter implements Reporter {
  private readonly results: StructuredTestResult[] = [];
  private outputFile: string;

  constructor(options: StructuredReporterOptions = {}) {
    this.outputFile = options.outputFile ?? 'reports/results/test-results.json';
  }

  onBegin(config: FullConfig): void {
    this.outputFile = resolve(config.rootDir, '..', this.outputFile);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const error = result.error;
    const classification = analyzeFailure(error ? { error } : {});
    const evidence = evidenceFrom(result);
    const expected = annotation(test, 'expected');
    const actual = annotation(test, 'actual');

    this.results.push({
      testId: testIdFrom(test),
      title: test.title,
      project: test.parent.project()?.name ?? 'unknown',
      status: result.status === 'passed' ? 'PASS' : classification.status,
      durationMs: result.duration,
      ...(expected ? { expected } : {}),
      ...(actual ? { actual } : {}),
      ...(evidence ? { evidence } : {}),
      ...(error ? { failure: serializeFailure(error) } : {}),
      ...(error ? { classificationReason: classification.reason } : {}),
      completedAt: new Date().toISOString(),
    });
  }

  async onEnd(_result: FullResult): Promise<void> {
    const summary = emptySummary();
    for (const result of this.results) {
      summary[result.status] += 1;
    }

    const output: TestRunResult = {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      results: this.results,
      summary,
    };

    await mkdir(dirname(this.outputFile), { recursive: true });
    await writeFile(this.outputFile, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  }
}
