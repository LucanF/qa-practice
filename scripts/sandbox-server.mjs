// A local server for java-lab and playwright-lab: the ShopLite API under /api/v1 and the practice app under /nibbl/.
// Run: npm run lab:server (port 4300). Each API request starts from fresh data, like the public version.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import api from '../api/sandbox.js';

const root = path.resolve(import.meta.dirname, '..', 'public', 'nibbl');
const port = Number(process.env.PORT || 4300);
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json' };

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname.startsWith('/api/v1')) return api(req, res);
  const file = path.join(root, pathname.replace(/^\/nibbl\/?/, '') || 'index.html');
  if (!pathname.startsWith('/nibbl') || !file.startsWith(root + path.sep) || !TYPES[path.extname(file)] || !fs.existsSync(file)) {
    res.statusCode = 404;
    return res.end('Not found');
  }
  res.setHeader('content-type', TYPES[path.extname(file)]);
  return res.end(fs.readFileSync(file));
}).listen(port, '127.0.0.1', () => console.log(`Lab server: http://localhost:${port}/nibbl/ and http://localhost:${port}/api/v1/health`));
