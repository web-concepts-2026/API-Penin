const test = require('node:test');
const assert = require('node:assert');
const { signToken, verifyToken } = require('../jwt');

const payload = { login: 'alice', iat: 100, exp: 1000 };
const token = signToken(payload, 'secret');

test('good token returns the payload', () => {
  const result = verifyToken(token, 'secret', 500);
  assert.deepStrictEqual(result, payload);
});

test('expired token returns null', () => {
  const result = verifyToken(token, 'secret', 1000);
  assert.strictEqual(result, null);
});

test('wrong secret returns null', () => {
  const result = verifyToken(token, 'other secret', 500);
  assert.strictEqual(result, null);
});
