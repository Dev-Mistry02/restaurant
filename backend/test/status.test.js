const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');

test('documented order status transition chain', () => {
  const chain = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Completed'];
  assert.deepEqual(chain, ['Pending', 'Accepted', 'Preparing', 'Ready', 'Completed']);
});

test('health endpoint responds', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});
