// ShopLite: a tiny, deterministic REST API used by the API Testing Lab.
// The same code runs in the browser (API Lab runner) and as a Vercel
// serverless function (/api/v1/*), so learners can also hit it from Postman.

export const USERS = [
  { id: 1, email: 'alice@example.com', password: 'Passw0rd!', name: 'Alice', role: 'customer', token: 'tok_alice' },
  { id: 2, email: 'bob@example.com', password: 'Passw0rd!', name: 'Bob', role: 'customer', token: 'tok_bob' },
  { id: 3, email: 'admin@example.com', password: 'Admin123!', name: 'Admin', role: 'admin', token: 'tok_admin' },
];

export const TOKENS = {
  alice: 'tok_alice',
  bob: 'tok_bob',
  admin: 'tok_admin',
  expired: 'tok_expired',
};

const CATEGORIES = ['electronics', 'home', 'office'];

export function createDb() {
  return {
    products: [
      { id: 1, name: 'Mechanical keyboard', price: 89.9, category: 'electronics', stock: 12 },
      { id: 2, name: 'USB-C cable', price: 9.5, category: 'electronics', stock: 100 },
      { id: 3, name: 'Coffee mug', price: 12, category: 'home', stock: 0 },
      { id: 4, name: 'Notebook A5', price: 4.25, category: 'office', stock: 40 },
      { id: 5, name: 'Desk lamp', price: 34, category: 'home', stock: 5 },
    ],
    orders: [{ id: 5001, userId: 2, productId: 2, quantity: 1, total: 9.5, status: 'paid' }],
    idempotency: {},
    nextProductId: 6,
    nextOrderId: 5002,
  };
}

const json = (status, body, headers = {}) => ({
  status,
  headers: body === undefined ? headers : { 'content-type': 'application/json', ...headers },
  body,
});
const error = (status, code, message, extra = {}) => json(status, { error: code, message, ...extra });

function lowerKeys(obj = {}) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) out[k.toLowerCase()] = v;
  return out;
}

function authenticate(headers) {
  const raw = headers.authorization;
  if (!raw) return { fail: error(401, 'unauthorized', 'Missing Authorization header.') };
  const match = /^Bearer\s+(\S+)$/.exec(raw);
  if (!match) return { fail: error(401, 'unauthorized', 'Authorization header must be "Bearer <token>".') };
  if (match[1] === TOKENS.expired) return { fail: error(401, 'token_expired', 'The access token has expired.') };
  const user = USERS.find((u) => u.token === match[1]);
  if (!user) return { fail: error(401, 'unauthorized', 'Invalid access token.') };
  return { user };
}

function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

function readJson(req, headers) {
  if (req.body === undefined || req.body === null || req.body === '') return { body: undefined };
  const type = headers['content-type'] || '';
  if (!type.includes('application/json')) {
    return { fail: error(415, 'unsupported_media_type', 'Send the body as application/json.') };
  }
  if (typeof req.body !== 'string') return { body: req.body };
  try {
    return { body: JSON.parse(req.body) };
  } catch {
    return { fail: error(400, 'malformed_json', 'The request body is not valid JSON.') };
  }
}

function validateProduct(body, partial) {
  const details = [];
  const has = (k) => body[k] !== undefined;
  if (!partial || has('name')) {
    if (typeof body.name !== 'string' || !body.name.trim()) details.push({ field: 'name', issue: 'required, non-empty string' });
    else if (body.name.length > 100) details.push({ field: 'name', issue: 'max 100 characters' });
  }
  if (!partial || has('price')) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price)) details.push({ field: 'price', issue: 'required number' });
    else if (body.price <= 0) details.push({ field: 'price', issue: 'must be greater than 0' });
  }
  if (!partial || has('category')) {
    if (!CATEGORIES.includes(body.category)) details.push({ field: 'category', issue: `one of: ${CATEGORIES.join(', ')}` });
  }
  if (!partial || has('stock')) {
    if (!Number.isInteger(body.stock) || body.stock < 0) details.push({ field: 'stock', issue: 'integer >= 0' });
  }
  return details;
}

const round2 = (n) => Math.round(n * 100) / 100;

function parseQuery(path) {
  const [pathname, qs = ''] = path.split('?');
  return { pathname: pathname.replace(/\/+$/, '') || '/', query: new URLSearchParams(qs) };
}

function methodNotAllowed(allowed) {
  return json(
    405,
    { error: 'method_not_allowed', message: `Allowed: ${allowed.join(', ')}.` },
    { allow: allowed.join(', ') },
  );
}

export function handle(req, db) {
  const method = (req.method || 'GET').toUpperCase();
  const headers = lowerKeys(req.headers);
  const { pathname, query } = parseQuery(req.path || '/');
  const seg = pathname.split('/').filter(Boolean);

  const needAuth = () => authenticate(headers);
  const needAdmin = () => {
    const a = authenticate(headers);
    if (a.fail) return a;
    if (a.user.role !== 'admin') return { fail: error(403, 'forbidden', 'Admin role required.') };
    return a;
  };

  // GET /health
  if (pathname === '/health') {
    if (method !== 'GET') return methodNotAllowed(['GET']);
    return json(200, { status: 'ok' });
  }

  // POST /auth/login
  if (pathname === '/auth/login') {
    if (method !== 'POST') return methodNotAllowed(['POST']);
    const parsed = readJson(req, headers);
    if (parsed.fail) return parsed.fail;
    const body = parsed.body || {};
    const details = [];
    if (typeof body.email !== 'string' || !body.email) details.push({ field: 'email', issue: 'required' });
    if (typeof body.password !== 'string' || !body.password) details.push({ field: 'password', issue: 'required' });
    if (details.length) return error(400, 'validation_error', 'Email and password are required.', { details });
    const user = USERS.find((u) => u.email === body.email.trim().toLowerCase() && u.password === body.password);
    if (!user) return error(401, 'invalid_credentials', 'Invalid email or password.');
    return json(200, { token: user.token, tokenType: 'Bearer', expiresIn: 3600, user: publicUser(user) });
  }

  // GET /users/me
  if (pathname === '/users/me') {
    if (method !== 'GET') return methodNotAllowed(['GET']);
    const a = needAuth();
    if (a.fail) return a.fail;
    return json(200, publicUser(a.user));
  }

  // /products
  if (seg[0] === 'products' && seg.length === 1) {
    if (method === 'GET') {
      let items = db.products;
      const category = query.get('category');
      if (category !== null) {
        if (!CATEGORIES.includes(category)) {
          return error(400, 'invalid_parameter', `category must be one of: ${CATEGORIES.join(', ')}.`);
        }
        items = items.filter((p) => p.category === category);
      }
      let limit = 20;
      if (query.has('limit')) {
        const raw = query.get('limit');
        limit = Number(raw);
        if (!/^\d+$/.test(raw) || limit < 1 || limit > 50) {
          return error(400, 'invalid_parameter', 'limit must be an integer between 1 and 50.');
        }
      }
      return json(200, { items: items.slice(0, limit), total: items.length, limit });
    }
    if (method === 'POST') {
      const a = needAdmin();
      if (a.fail) return a.fail;
      const parsed = readJson(req, headers);
      if (parsed.fail) return parsed.fail;
      const body = parsed.body;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return error(400, 'invalid_body', 'Body must be a JSON object.');
      }
      const details = validateProduct(body, false);
      if (details.length) return error(422, 'validation_error', 'Some fields are invalid.', { details });
      if (db.products.some((p) => p.name.toLowerCase() === body.name.trim().toLowerCase())) {
        return error(409, 'conflict', 'A product with this name already exists.');
      }
      const product = { id: db.nextProductId++, name: body.name.trim(), price: body.price, category: body.category, stock: body.stock };
      db.products.push(product);
      return json(201, product, { location: `/api/v1/products/${product.id}` });
    }
    return methodNotAllowed(['GET', 'POST']);
  }

  // /products/:id
  if (seg[0] === 'products' && seg.length === 2) {
    if (!['GET', 'PUT', 'PATCH', 'DELETE'].includes(method)) return methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']);
    if (!/^\d+$/.test(seg[1])) return error(400, 'invalid_parameter', 'Product id must be a positive integer.');
    const id = Number(seg[1]);
    if (method !== 'GET') {
      const a = needAdmin();
      if (a.fail) return a.fail;
    }
    const product = db.products.find((p) => p.id === id);
    if (!product) return error(404, 'not_found', `Product ${id} does not exist.`);
    if (method === 'GET') return json(200, product);
    if (method === 'DELETE') {
      db.products = db.products.filter((p) => p.id !== id);
      return json(204, undefined);
    }
    const parsed = readJson(req, headers);
    if (parsed.fail) return parsed.fail;
    const body = parsed.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) return error(400, 'invalid_body', 'Body must be a JSON object.');
    const details = validateProduct(body, method === 'PATCH');
    if (details.length) return error(422, 'validation_error', 'Some fields are invalid.', { details });
    const fields = ['name', 'price', 'category', 'stock'];
    for (const f of fields) if (body[f] !== undefined) product[f] = f === 'name' ? body[f].trim() : body[f];
    return json(200, product);
  }

  // /orders
  if (seg[0] === 'orders' && seg.length === 1) {
    if (method !== 'POST') return methodNotAllowed(['POST']);
    const a = needAuth();
    if (a.fail) return a.fail;
    const key = headers['idempotency-key'];
    if (key && db.idempotency[`${a.user.id}:${key}`]) {
      const existing = db.orders.find((o) => o.id === db.idempotency[`${a.user.id}:${key}`]);
      return json(200, existing, { 'idempotent-replayed': 'true' });
    }
    const parsed = readJson(req, headers);
    if (parsed.fail) return parsed.fail;
    const body = parsed.body || {};
    const details = [];
    if (!Number.isInteger(body.productId)) details.push({ field: 'productId', issue: 'required integer' });
    if (!Number.isInteger(body.quantity) || body.quantity < 1 || body.quantity > 10) {
      details.push({ field: 'quantity', issue: 'integer between 1 and 10' });
    }
    if (details.length) return error(422, 'validation_error', 'Some fields are invalid.', { details });
    const product = db.products.find((p) => p.id === body.productId);
    if (!product) return error(422, 'validation_error', 'Some fields are invalid.', { details: [{ field: 'productId', issue: 'unknown product' }] });
    if (product.stock < body.quantity) return error(409, 'out_of_stock', `Only ${product.stock} left in stock.`);
    product.stock -= body.quantity;
    const order = { id: db.nextOrderId++, userId: a.user.id, productId: product.id, quantity: body.quantity, total: round2(product.price * body.quantity), status: 'paid' };
    db.orders.push(order);
    if (key) db.idempotency[`${a.user.id}:${key}`] = order.id;
    return json(201, order, { location: `/api/v1/orders/${order.id}` });
  }

  // /orders/:id
  if (seg[0] === 'orders' && seg.length === 2) {
    if (method !== 'GET') return methodNotAllowed(['GET']);
    const a = needAuth();
    if (a.fail) return a.fail;
    if (!/^\d+$/.test(seg[1])) return error(400, 'invalid_parameter', 'Order id must be a positive integer.');
    const order = db.orders.find((o) => o.id === Number(seg[1]));
    if (!order) return error(404, 'not_found', 'Order not found.');
    if (order.userId !== a.user.id && a.user.role !== 'admin') return error(403, 'forbidden', 'This order belongs to another user.');
    return json(200, order);
  }

  return error(404, 'not_found', `No route for ${method} ${pathname}.`);
}
