import { test, describe } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { generateToken } from '../src/utils/token.js';

describe('Security & Authorization Boundary Tests', () => {
  const app = createApp();

  const userA_Id = '507f1f77bcf86cd799439011';
  const tokenUserA = generateToken({ userId: userA_Id, email: 'userA@example.com' });

  test('Rejects requests with forged / tampered Bearer token', async () => {
    const res = await request(app)
      .get('/api/documents')
      .set('Authorization', 'Bearer invalid.tampered.token');
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'INVALID_TOKEN');
  });

  test('Rejects requests with missing Bearer prefix', async () => {
    const res = await request(app)
      .get('/api/documents')
      .set('Authorization', tokenUserA);
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'UNAUTHORIZED');
  });

  test('Rejects invalid ObjectId format on document routes', async () => {
    const res = await request(app)
      .get('/api/documents/not-a-valid-object-id')
      .set('Authorization', `Bearer ${tokenUserA}`);
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.error.code, 'INVALID_ID');
  });

  test('Rejects invalid ObjectId format on chat routes', async () => {
    const res = await request(app)
      .get('/api/chats/not-a-valid-object-id')
      .set('Authorization', `Bearer ${tokenUserA}`);
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.error.code, 'INVALID_ID');
  });

  test('Rejects upload request without file payload', async () => {
    const res = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${tokenUserA}`)
      .send({});
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.error.code, 'FILE_REQUIRED');
  });

  test('Rejects chat ask with empty question', async () => {
    const res = await request(app)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${tokenUserA}`)
      .send({
        documentId: '507f1f77bcf86cd799439011',
        question: '   ',
      });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.error.code, 'EMPTY_QUESTION');
  });
});
