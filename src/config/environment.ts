import 'dotenv/config';

export interface TestEnvironment {
  baseUrl: string;
  qaEmail?: string;
  qaPassword?: string;
}

function requireValue(name: string, value: string | undefined): string {
  const normalized = value?.trim();

  if (!normalized) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return normalized;
}

export function loadTestEnvironment(options: { requireCredentials?: boolean } = {}): TestEnvironment {
  const baseUrl = requireValue('BASE_URL', process.env.BASE_URL);
  const qaEmail = process.env.QA_EMAIL?.trim();
  const qaPassword = process.env.QA_PASSWORD?.trim();

  if (options.requireCredentials) {
    return {
      baseUrl,
      qaEmail: requireValue('QA_EMAIL', qaEmail),
      qaPassword: requireValue('QA_PASSWORD', qaPassword),
    };
  }

  return {
    baseUrl,
    ...(qaEmail ? { qaEmail } : {}),
    ...(qaPassword ? { qaPassword } : {}),
  };
}
