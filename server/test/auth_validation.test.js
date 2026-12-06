import { describe, it } from 'node:test';
import assert from 'node:assert';
import { validateRegister, validateLogin } from '../middleware/validate.js';
import { generateToken, JWT_SECRET, requireRole, requireAdmin } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

function createMockReqRes(body = {}, headers = {}) {
  const req = { body, headers, method: 'POST', user: null };
  const res = {
    statusCode: 200,
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.data = payload;
      return this;
    }
  };
  return { req, res };
}

describe('Authentication & Authorization Middleware & Validation', () => {
  it('should reject registration when name is missing', () => {
    const { req, res } = createMockReqRes({ email: 'student@college.edu.bt', password: 'Password123!' });
    let nextCalled = false;
    validateRegister(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /name is required/i);
  });

  it('should reject registration when email format is invalid', () => {
    const { req, res } = createMockReqRes({ name: 'Student', email: 'invalid-email', password: 'Password123!' });
    let nextCalled = false;
    validateRegister(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /valid email/i);
  });

  it('should reject registration when password is less than 8 characters', () => {
    const { req, res } = createMockReqRes({ name: 'Student', email: 'student@college.edu.bt', password: 'short' });
    let nextCalled = false;
    validateRegister(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /at least 8 characters/i);
  });

  it('should sanitize registration inputs and strip role parameter from browser', () => {
    const { req, res } = createMockReqRes({
      name: ' Karma Dorji  ',
      email: '  Karma@College.Edu.Bt  ',
      password: 'Password123!',
      role: 'admin' // Attempted privilege escalation
    });
    let nextCalled = false;
    validateRegister(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, true);
    assert.strictEqual(req.body.name, 'Karma Dorji');
    assert.strictEqual(req.body.email, 'karma@college.edu.bt');
    assert.strictEqual(req.body.role, undefined, 'Role must be stripped to prevent unauthorized admin creation');
  });

  it('should reject login with missing credentials', () => {
    const { req, res } = createMockReqRes({});
    let nextCalled = false;
    validateLogin(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
  });

  it('should generate valid JWT tokens with correct payload', () => {
    const mockUser = {
      _id: '507f1f77bcf86cd799439011',
      name: 'Admin User',
      email: 'admin@quickshop.bt',
      role: 'admin'
    };
    const token = generateToken(mockUser);
    assert.ok(token);

    const decoded = jwt.verify(token, JWT_SECRET);
    assert.strictEqual(decoded.id, mockUser._id);
    assert.strictEqual(decoded.email, mockUser.email);
    assert.strictEqual(decoded.role, mockUser.role);
  });

  it('should enforce role-based authorization for admin routes', () => {
    const { req, res } = createMockReqRes();
    req.user = { role: 'customer', name: 'Karma' };

    let nextCalled = false;
    requireAdmin(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 403);
    assert.match(res.data.message, /Forbidden/i);
  });

  it('should allow admin users through admin authorization check', () => {
    const { req, res } = createMockReqRes();
    req.user = { role: 'admin', name: 'Admin Karma' };

    let nextCalled = false;
    requireAdmin(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, true);
  });
});
