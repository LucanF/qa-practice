import { createDb, handle, TOKENS } from './sandbox.js';

export const BASE_PATH = '/api/v1';

export function buildRequest(step) {
  const headers = { ...(step.headers || {}) };
  if (step.auth) headers.Authorization = `Bearer ${TOKENS[step.auth] ?? step.auth}`;
  let body = step.body;
  if (body !== undefined && typeof body !== 'string') {
    if (!Object.keys(headers).some((h) => h.toLowerCase() === 'content-type')) headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  return { method: step.method, path: step.path, headers, body };
}

export function getPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function describe(v) {
  return v === undefined ? 'undefined' : JSON.stringify(v);
}

export function checkValue(actual, expected) {
  if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
    if ('exists' in expected) return expected.exists ? actual !== undefined : actual === undefined;
    if ('type' in expected) return (Array.isArray(actual) ? 'array' : typeof actual) === expected.type;
    if ('minLength' in expected) return Array.isArray(actual) && actual.length >= expected.minLength;
    if ('contains' in expected) return typeof actual === 'string' && actual.includes(expected.contains);
  }
  return JSON.stringify(actual) === JSON.stringify(expected);
}

function label(expected) {
  if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
    if ('exists' in expected) return expected.exists ? 'is present' : 'is absent';
    if ('type' in expected) return `is a ${expected.type}`;
    if ('minLength' in expected) return `has at least ${expected.minLength} items`;
    if ('contains' in expected) return `contains "${expected.contains}"`;
  }
  return `equals ${describe(expected)}`;
}

export function evaluate(response, expect) {
  const checks = [{ name: `status is ${expect.status}`, pass: response.status === expect.status, actual: response.status }];
  for (const [path, expected] of Object.entries(expect.body || {})) {
    const actual = getPath(response.body, path);
    checks.push({ name: `body.${path} ${label(expected)}`, pass: checkValue(actual, expected), actual: describe(actual) });
  }
  const lower = Object.fromEntries(Object.entries(response.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  for (const [name, expected] of Object.entries(expect.headers || {})) {
    const actual = lower[name.toLowerCase()];
    checks.push({ name: `header ${name} ${label(expected)}`, pass: checkValue(actual, expected), actual: describe(actual) });
  }
  return checks;
}

// Each case runs against a fresh database, so cases are independent and can run in any order.
export function runCase(testCase) {
  const db = createDb();
  for (const step of testCase.before || []) handle(buildRequest(step), db);
  const request = buildRequest(testCase.request);
  const started = performance.now();
  const response = handle(request, db);
  const ms = performance.now() - started;
  const checks = evaluate(response, testCase.expect);
  return { request, response, checks, pass: checks.every((c) => c.pass), ms };
}

export function sendOnce(request, db) {
  return handle(request, db);
}

export { createDb };
