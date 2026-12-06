import { describe, it } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import app from '../app.js';

describe('Express API Endpoints & Route Security', () => {
  it('GET /api/health should return status ok', async () => {
    const res = await request(app).get('/api/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'ok');
  });

  it('POST /api/auth/register should return 400 when missing required fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'invalid' });
    assert.strictEqual(res.status, 400);
    assert.ok(res.body.message);
  });

  it('POST /api/auth/login should return 400 when credentials are empty', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({});
    assert.strictEqual(res.status, 400);
    assert.ok(res.body.message);
  });

  it('POST /api/auth/reset-password should accept valid email', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ email: 'student@college.edu.bt' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
  });

  it('POST /api/products should require authentication (401)', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Test Product', category: 'Stationery', price: 20 });
    assert.strictEqual(res.status, 401);
    assert.match(res.body.message, /Authentication required/i);
  });

  it('PUT /api/products/:id should require authentication (401)', async () => {
    const res = await request(app)
      .put('/api/products/1')
      .send({ price: 99 });
    assert.strictEqual(res.status, 401);
  });

  it('DELETE /api/products/:id should require authentication (401)', async () => {
    const res = await request(app)
      .delete('/api/products/1');
    assert.strictEqual(res.status, 401);
  });

  it('GET /api/orders should require authentication (401)', async () => {
    const res = await request(app)
      .get('/api/orders');
    assert.strictEqual(res.status, 401);
  });

  it('POST /api/orders should reject invalid order payload with 400', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({
        customer: { name: 'Karma' },
        items: []
      });
    assert.strictEqual(res.status, 400);
  });

  it('GET /api/nonexistent-route should return consistent 404 JSON', async () => {
    const res = await request(app).get('/api/nonexistent-route');
    assert.strictEqual(res.status, 404);
    assert.match(res.body.message, /not found/i);
  });
});
