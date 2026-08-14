import { readFile } from 'node:fs/promises';

import { parse } from 'yaml';

import type { BusinessSpec } from '../types/business-spec';

const forbiddenImplementationPattern =
  /(?:\b(?:css selector|xpath|locator|getByTestId|getByRole|getByLabel|getByPlaceholder)\b|page\.|\/\/\w+\[|\[[\w-]+\s*=)/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(record: Record<string, unknown>, field: string): string {
  const value = record[field];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Business spec field "${field}" must be a non-empty string.`);
  }
  return value.trim();
}

function requireStringArray(record: Record<string, unknown>, field: string): string[] {
  const value = record[field];
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || item.trim() === '')) {
    throw new Error(`Business spec field "${field}" must be an array of non-empty strings.`);
  }
  return value.map((item) => (item as string).trim());
}

function readTestData(record: Record<string, unknown>): Record<string, string> | undefined {
  const value = record.testData;
  if (value === undefined) {
    return undefined;
  }
  if (!isRecord(value) || Object.values(value).some((item) => typeof item !== 'string')) {
    throw new Error('Business spec field "testData" must map names to symbolic string values.');
  }
  return value as Record<string, string>;
}

function assertNoImplementationDetails(spec: BusinessSpec): void {
  const searchable = JSON.stringify(spec);
  if (forbiddenImplementationPattern.test(searchable)) {
    throw new Error('Business specs must not contain selectors, locators, or Playwright implementation details.');
  }
}

export function parseBusinessSpec(source: string): BusinessSpec {
  const value: unknown = parse(source);
  if (!isRecord(value)) {
    throw new Error('Business spec must be a YAML object.');
  }

  const testData = readTestData(value);
  const spec: BusinessSpec = {
    id: requireString(value, 'id'),
    feature: requireString(value, 'feature'),
    title: requireString(value, 'title'),
    goal: requireString(value, 'goal'),
    preconditions: requireStringArray(value, 'preconditions'),
    ...(testData ? { testData } : {}),
    steps: requireStringArray(value, 'steps'),
    expected: requireStringArray(value, 'expected'),
  };

  if (!/^[A-Z][A-Z0-9_-]+-[0-9]{3,}$/.test(spec.id)) {
    throw new Error(`Invalid business spec id: ${spec.id}`);
  }

  assertNoImplementationDetails(spec);
  return spec;
}

export async function loadBusinessSpec(path: string): Promise<BusinessSpec> {
  return parseBusinessSpec(await readFile(path, 'utf8'));
}
