// Public HTTP version of the ShopLite sandbox: https://<deployment>/api/v1/...
// Every request starts from the same seed data, so writes are never persisted.
import { createDb, handle } from '../src/mock-api/sandbox.js';

function readRaw(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 100_000) reject(new Error('too_large'));
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function resolvePath(req) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/v1')) return url.pathname.slice('/api/v1'.length) + url.search;
  const rest = url.searchParams.get('path') || '';
  url.searchParams.delete('path');
  const qs = url.searchParams.toString();
  return `/${rest}${qs ? `?${qs}` : ''}`;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Idempotency-Key');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Expose-Headers', 'Location, Allow, Idempotent-Replayed');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }
  let body;
  try {
    body = await readRaw(req);
  } catch {
    res.statusCode = 413;
    res.setHeader('content-type', 'application/json');
    return res.end(JSON.stringify({ error: 'payload_too_large', message: 'Body must be under 100 KB.' }));
  }
  const result = handle({ method: req.method, path: resolvePath(req), headers: req.headers, body }, createDb());
  res.statusCode = result.status;
  for (const [k, v] of Object.entries(result.headers)) res.setHeader(k, v);
  res.end(result.body === undefined ? undefined : JSON.stringify(result.body, null, 2));
}
