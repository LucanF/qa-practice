import { describe, expect, it } from 'vitest';
import suite from '../content/api-lab/suite.json';
import { runCase } from '../src/mock-api/runner.js';

describe('API Lab suite runs green against the ShopLite sandbox', () => {
  for (const testCase of suite.cases) {
    it(`${testCase.id} ${testCase.title}`, () => {
      const result = runCase(testCase);
      const failed = result.checks.filter((c) => !c.pass);
      expect(failed, JSON.stringify(result.response)).toEqual([]);
    });
  }
});
