import {
  AutomationFailure,
  BusinessFailure,
  ClassifiedFailure,
  InfraFailure,
} from './failure-errors';
import type {
  ClassificationDecision,
  FailurePhase,
  SerializedFailure,
} from '../types/failure';

export interface FailureSignal {
  error?: unknown;
  phase?: FailurePhase;
}

const infrastructurePattern =
  /\b(?:ECONNREFUSED|ECONNRESET|ENOTFOUND|ERR_NAME_NOT_RESOLVED|net::ERR_|browser (?:has been )?closed|browser crash|target closed|database unavailable|service unavailable)\b/i;

const locatorPattern =
  /\b(?:locator|strict mode violation|waiting for getBy\w+|waiting for locator|element is not attached|element was detached|resolved to \d+ elements)\b/i;

const typedClassifications = new Map<string, ClassificationDecision>([
  [
    BusinessFailure.name,
    decision('BUSINESS_FAIL', 'A business assertion explicitly reported an unmet expectation.', 'high'),
  ],
  [
    AutomationFailure.name,
    decision('AUTOMATION_FAIL', 'A semantic action explicitly reported an automation mapping failure.', 'high'),
  ],
  [InfraFailure.name, decision('INFRA_FAIL', 'Infrastructure explicitly reported an unavailable dependency.', 'high')],
]);

function decision(
  status: ClassificationDecision['status'],
  reason: string,
  confidence: ClassificationDecision['confidence'],
): ClassificationDecision {
  return {
    status,
    reason,
    confidence,
    selfHealingAllowed: status === 'AUTOMATION_FAIL',
  };
}

function errorIdentity(error: unknown): { name?: string; message: string } {
  if (error instanceof Error) {
    return { name: error.name, message: error.message };
  }

  if (typeof error === 'object' && error !== null) {
    const candidate = error as { name?: unknown; message?: unknown };
    return {
      ...(typeof candidate.name === 'string' ? { name: candidate.name } : {}),
      message: typeof candidate.message === 'string' ? candidate.message : String(error),
    };
  }

  return { message: String(error) };
}

export function serializeFailure(error: unknown): SerializedFailure {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      ...(error.stack ? { stack: error.stack } : {}),
    };
  }

  const identity = errorIdentity(error);
  return { ...identity };
}

export function analyzeFailure(signal: FailureSignal): ClassificationDecision {
  if (signal.error === undefined) {
    return decision('PASS', 'The test completed without an error.', 'high');
  }

  if (signal.error instanceof ClassifiedFailure) {
    return decision(
      signal.error.classification,
      `Typed failure: ${signal.error.name}.`,
      'high',
    );
  }

  const { name, message } = errorIdentity(signal.error);
  const typed = name ? typedClassifications.get(name) : undefined;

  if (typed) {
    return typed;
  }

  if (infrastructurePattern.test(message)) {
    return decision('INFRA_FAIL', 'The error matches a known infrastructure failure signal.', 'medium');
  }

  if (signal.phase === 'business-assertion') {
    return decision('BUSINESS_FAIL', 'The failure occurred inside the explicit business assertion boundary.', 'high');
  }

  if (signal.phase === 'semantic-action' && locatorPattern.test(message)) {
    return decision(
      'AUTOMATION_FAIL',
      'A locator-related error occurred inside a semantic action boundary.',
      'medium',
    );
  }

  return decision(
    'UNKNOWN_FAIL',
    'There is not enough evidence to safely distinguish an application, automation, or infrastructure failure.',
    'low',
  );
}
