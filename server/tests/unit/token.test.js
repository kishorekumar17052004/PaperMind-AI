import { test, describe } from 'node:test';
import assert from 'node:assert';
import { generateToken, verifyToken } from '../../src/utils/token.js';

describe('Token Utilities Unit Tests', () => {
  test('generates and verifies a valid JWT token', () => {
    const payload = { userId: '507f1f77bcf86cd799439011', email: 'test@example.com' };
    const token = generateToken(payload);
    assert.ok(typeof token === 'string');

    const decoded = verifyToken(token);
    assert.strictEqual(decoded.userId, payload.userId);
    assert.strictEqual(decoded.email, payload.email);
  });

  test('returns null for tampered or invalid token', () => {
    const invalidToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature';
    const decoded = verifyToken(invalidToken);
    assert.strictEqual(decoded, null);
  });
});
