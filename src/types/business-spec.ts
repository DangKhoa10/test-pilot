export interface BusinessSpec {
  id: string;
  feature: string;
  title: string;
  goal: string;
  preconditions: string[];
  testData?: Record<string, string>;
  steps: string[];
  expected: string[];
}
