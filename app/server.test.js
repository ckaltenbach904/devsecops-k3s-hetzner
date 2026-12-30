// Functional and security tests - run with: npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('./server');

let server;
let base;
before(() => new Promise((resolve) => {
  server = app.listen(0, () => {
    base = `http://127.0.0.1:${server.address().port}`;
    resolve();
  });
}));
after(() => server.close());

// ---------- functional tests ----------
test('GET /health returns ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: 'ok' });
});

test('GET /api/products returns the product list', async () => {
  const res = await fetch(`${base}/api/products`);
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body));
  assert.strictEqual(body.length, 3);
});

test('GET /api/products/1 returns one product', async () => {
  const res = await fetch(`${base}/api/products/1`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).id, 1);
});

test('unknown product returns 404', async () => {
  const res = await fetch(`${base}/api/products/999`);
  assert.strictEqual(res.status, 404);
});

// ---------- security tests ----------
test('security headers are set', async () => {
  const res = await fetch(`${base}/`);
  assert.strictEqual(res.headers.get('x-content-type-options'), 'nosniff');
  assert.strictEqual(res.headers.get('x-frame-options'), 'DENY');
  assert.ok(res.headers.get('content-security-policy'));
});

test('framework is not revealed (no X-Powered-By)', async () => {
  const res = await fetch(`${base}/`);
  assert.strictEqual(res.headers.get('x-powered-by'), null);
});

test('SQL-injection style input is rejected', async () => {
  const res = await fetch(`${base}/api/products/${encodeURIComponent("' OR 1=1; --")}`);
  assert.strictEqual(res.status, 400);
});

test('errors do not leak stack traces', async () => {
  const res = await fetch(`${base}/does-not-exist`);
  const text = await res.text();
  assert.strictEqual(res.status, 404);
  assert.ok(!text.includes('at '), 'response must not contain a stack trace');
});
