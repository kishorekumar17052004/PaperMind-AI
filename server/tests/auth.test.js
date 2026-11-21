import { test, describe } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Auth Validation & Route Protection Tests', () => {
  const app = createApp();

  test('POST /api/auth/register rejects missing fields with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({});
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'VALIDATION_ERROR');
  });

  test('POST /api/auth/register rejects short passwords with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'short',
    });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.error.message.includes('at least 8 characters'));
  });

  test('POST /api/auth/login rejects empty email or password with 400', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: '',
      password: '',
    });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'VALIDATION_ERROR');
  });

  test('GET /api/documents rejects unauthenticated request with 401', async () => {
    const res = await request(app).get('/api/documents');
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'UNAUTHORIZED');
  });

  test('POST /api/chat/ask rejects unauthenticated request with 401', async () => {
    const res = await request(app).post('/api/chat/ask').send({
      question: 'What is the methodology?',
    });
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'UNAUTHORIZED');
  });
});
