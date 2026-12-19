// Generates a Postman collection (public/shoplite.postman_collection.json) from the API Lab suite.
import fs from 'node:fs';
import path from 'node:path';
import { buildRequest } from '../src/mock-api/runner.js';

const root = path.resolve(import.meta.dirname, '..');
const suite = JSON.parse(fs.readFileSync(path.join(root, 'content/api-lab/suite.json'), 'utf8'));

const groups = new Map();
for (const c of suite.cases) {
  if (c.before) continue; // needs previous state; only runs in the in-app runner
  const req = buildRequest(c.request);
  const [p, q = ''] = req.path.split('?');
  const tests = [`pm.test("status is ${c.expect.status}", () => pm.response.to.have.status(${c.expect.status}));`];
  for (const [field, expected] of Object.entries(c.expect.body || {})) {
    if (expected && typeof expected === 'object' && 'exists' in expected) continue;
    if (expected && typeof expected === 'object') continue;
    const access = field.split('.').map((k) => (/^\d+$/.test(k) ? `[${k}]` : `[${JSON.stringify(k)}]`)).join('');
    tests.push(`pm.test("body.${field}", () => pm.expect(pm.response.json()${access}).to.eql(${JSON.stringify(expected)}));`);
  }
  const item = {
    name: `[${c.type}] ${c.title}`,
    request: {
      method: req.method,
      header: Object.entries(req.headers).map(([key, value]) => ({ key, value })),
      url: {
        raw: `{{baseUrl}}${req.path}`,
        host: ['{{baseUrl}}'],
        path: p.split('/').filter(Boolean),
        query: q ? [...new URLSearchParams(q)].map(([key, value]) => ({ key, value })) : [],
      },
      ...(req.body !== undefined ? { body: { mode: 'raw', raw: req.body } } : {}),
    },
    event: [{ listen: 'test', script: { type: 'text/javascript', exec: tests } }],
  };
  if (!groups.has(c.group)) groups.set(c.group, []);
  groups.get(c.group).push(item);
}

const collection = {
  info: {
    name: 'QA Practice – ShopLite API suite',
    description: 'Happy path and negative tests for the ShopLite sandbox API. Each request starts from fresh seed data.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  variable: [{ key: 'baseUrl', value: 'https://qa-practice.vercel.app/api/v1' }],
  item: [...groups].map(([name, item]) => ({ name, item })),
};
fs.mkdirSync(path.join(root, 'public'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/shoplite.postman_collection.json'), JSON.stringify(collection, null, 2) + '\n');
console.log(`Postman collection: ${collection.item.reduce((n, g) => n + g.item.length, 0)} requests`);
