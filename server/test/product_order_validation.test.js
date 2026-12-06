import { describe, it } from 'node:test';
import assert from 'node:assert';
import { validateProduct, validateOrder } from '../middleware/validate.js';

function createMockReqRes(body = {}, method = 'POST') {
  const req = { body, method, user: null };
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

describe('Product and Order Validation & Pricing Security', () => {
  it('should reject product creation when name is missing', () => {
    const { req, res } = createMockReqRes({ category: 'Beverages', price: 50 }, 'POST');
    let nextCalled = false;
    validateProduct(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /Product name is required/i);
  });

  it('should reject product creation when category is missing', () => {
    const { req, res } = createMockReqRes({ name: 'Apple Juice', price: 50 }, 'POST');
    let nextCalled = false;
    validateProduct(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /Category is required/i);
  });

  it('should reject negative product price or stock', () => {
    const { req, res } = createMockReqRes({ name: 'Apple Juice', category: 'Beverages', price: -10 }, 'POST');
    let nextCalled = false;
    validateProduct(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /non-negative/i);
  });

  it('should reject order without customer information', () => {
    const { req, res } = createMockReqRes({
      items: [{ productId: 1, quantity: 2 }],
      paymentMethod: 'QR Payment'
    });
    let nextCalled = false;
    validateOrder(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /Customer information is required/i);
  });

  it('should reject order with empty items list', () => {
    const { req, res } = createMockReqRes({
      customer: { name: 'Karma', email: 'karma@college.edu.bt', phone: '+975 17 000 000' },
      items: [],
      paymentMethod: 'QR Payment'
    });
    let nextCalled = false;
    validateOrder(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /at least one item/i);
  });

  it('should reject invalid item quantities or IDs', () => {
    const { req, res } = createMockReqRes({
      customer: { name: 'Karma', email: 'karma@college.edu.bt', phone: '+975 17 000 000' },
      items: [{ productId: -5, quantity: 0 }],
      paymentMethod: 'QR Payment'
    });
    let nextCalled = false;
    validateOrder(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
  });

  it('should reject invalid payment method', () => {
    const { req, res } = createMockReqRes({
      customer: { name: 'Karma', email: 'karma@college.edu.bt', phone: '+975 17 000 000' },
      items: [{ productId: 1, quantity: 2 }],
      paymentMethod: 'InvalidCryptoMethod'
    });
    let nextCalled = false;
    validateOrder(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, false);
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.data.message, /Payment method must be one of/i);
  });

  it('should strip browser-supplied sensitive fields (total, subtotal, deliveryFee, statuses)', () => {
    const { req, res } = createMockReqRes({
      customer: { name: 'Karma', email: 'karma@college.edu.bt', phone: '+975 17 000 000' },
      items: [{ productId: 1, quantity: 2 }],
      paymentMethod: 'QR Payment',
      total: 1,               // Attempted manipulation: claiming total is Nu 1
      subtotal: 1,
      deliveryFee: 0,
      orderStatus: 'Delivered', // Attempted manipulation: claiming order is already delivered
      paymentStatus: 'Paid'     // Attempted manipulation: claiming order is already paid
    });
    let nextCalled = false;
    validateOrder(req, res, () => { nextCalled = true; });

    assert.strictEqual(nextCalled, true);
    assert.strictEqual(req.body.total, undefined, 'Client total must never be trusted');
    assert.strictEqual(req.body.subtotal, undefined);
    assert.strictEqual(req.body.deliveryFee, undefined);
    assert.strictEqual(req.body.orderStatus, undefined);
    assert.strictEqual(req.body.paymentStatus, undefined);
  });
});
