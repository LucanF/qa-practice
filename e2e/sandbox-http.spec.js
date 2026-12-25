// Runs the API Lab suite over real HTTP against the public sandbox (/api/v1).
// Needs a deployment: BASE_URL=https://<deployment> npx playwright test sandbox-http
import { test, expect } from '@playwright/test';
import suite from '../content/api-lab/suite.json' with { type: 'json' };
import { buildRequest, evaluate } from '../src/mock-api/runner.js';

const remote = Boolean(process.env.BASE_URL);

test.describe('ShopLite sandbox over HTTP', () => {
  test.skip(!remote, 'Set BASE_URL to a deployment to run the HTTP suite');

  // Cases with "before" steps depend on state, which the stateless public endpoint does not keep.
  for (const c of suite.cases.filter((x) => !x.before)) {
    test(`[${c.type}] ${c.group}: ${c.title}`, async ({ request }) => {
      const req = buildRequest(c.request);
      const res = await request.fetch(`/api/v1${req.path}`, { method: req.method, headers: req.headers, data: typeof req.body === 'string' ? Buffer.from(req.body) : req.body, failOnStatusCode: false });
      const text = await res.text();
      let body;
      try { body = text ? JSON.parse(text) : undefined; } catch { body = text; }
      const failed = evaluate({ status: res.status(), headers: res.headers(), body }, c.expect).filter((x) => !x.pass);
      expect(failed, text).toEqual([]);
    });
  }
});
