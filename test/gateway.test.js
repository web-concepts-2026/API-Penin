const test = require('node:test');
const assert = require('node:assert');

process.env.JWT_SECRET = 'secret';
process.env.API_URL = 'http://fake-api';

const app = require('../app');
const { signToken } = require('../jwt');

const now = Math.floor(Date.now() / 1000);
const token = signToken({ login: 'alice', iat: now, exp: now + 900 }, 'secret');

test('no token returns 401 and fetch is not called', async (t) => {
  const fakeFetch = t.mock.method(globalThis, 'fetch', async () => Response.json({}));

  const response = await app.inject({ method: 'GET', url: '/api/products' });

  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(fakeFetch.mock.callCount(), 0);
});

test('good token returns products', async (t) => {
  const products = { data: ['laptop'] };
  const fakeFetch = t.mock.method(globalThis, 'fetch', async () => Response.json(products));

  const response = await app.inject({
    method: 'GET',
    url: '/api/products?page=2&limit=5',
    headers: { authorization: `Bearer ${token}` },
  });
  const url = fakeFetch.mock.calls[0].arguments[0];

  assert.strictEqual(response.statusCode, 200);
  assert.deepStrictEqual(response.json(), products);
  assert.strictEqual(url, 'http://fake-api/api/products?page=2&limit=5');
});

test('unavailable external API returns 502', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('no network');
  });

  const response = await app.inject({
    method: 'GET',
    url: '/api/products',
    headers: { authorization: `Bearer ${token}` },
  });

  assert.strictEqual(response.statusCode, 502);
});
