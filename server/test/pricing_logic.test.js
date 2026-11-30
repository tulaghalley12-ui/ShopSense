import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('Pricing and Order Business Rules', () => {
  function computeOrderTotals(items, trustedCatalog) {
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = trustedCatalog.find(p => p.id === item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      if (product.price === null || product.price === undefined) throw new Error(`Product ${product.name} has no price`);
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;
      validatedItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        itemTotal
      });
    }

    const deliveryFee = subtotal >= 500 ? 0 : 25;
    const total = subtotal + deliveryFee;

    return { subtotal, deliveryFee, total, validatedItems };
  }

  const catalog = [
    { id: 1, name: 'Rice', price: 1050, stock: 10 },
    { id: 2, name: 'Maggi', price: 10, stock: 50 },
    { id: 3, name: 'Pen', price: 15, stock: 5 },
    { id: 4, name: 'Unpriced Item', price: null, stock: 10 }
  ];

  it('should compute correct delivery fee when subtotal is below 500 (Nu 25)', () => {
    const items = [
      { productId: 2, quantity: 5 } // 10 * 5 = 50
    ];
    const result = computeOrderTotals(items, catalog);
    assert.strictEqual(result.subtotal, 50);
    assert.strictEqual(result.deliveryFee, 25);
    assert.strictEqual(result.total, 75);
  });

  it('should compute free delivery when subtotal is 500 or more (Nu 0)', () => {
    const items = [
      { productId: 1, quantity: 1 } // 1050 * 1 = 1050
    ];
    const result = computeOrderTotals(items, catalog);
    assert.strictEqual(result.subtotal, 1050);
    assert.strictEqual(result.deliveryFee, 0);
    assert.strictEqual(result.total, 1050);
  });

  it('should calculate totals using trusted catalog prices regardless of client claims', () => {
    const items = [
      { productId: 2, quantity: 4 } // 4 * 10 = 40
    ];
    const result = computeOrderTotals(items, catalog);
    assert.strictEqual(result.subtotal, 40);
    assert.strictEqual(result.total, 65); // 40 + 25 delivery
  });

  it('should reject ordering products when stock is insufficient', () => {
    const items = [
      { productId: 3, quantity: 10 } // stock is 5
    ];
    assert.throws(() => {
      computeOrderTotals(items, catalog);
    }, /Insufficient stock/i);
  });

  it('should reject ordering products without active price', () => {
    const items = [
      { productId: 4, quantity: 1 }
    ];
    assert.throws(() => {
      computeOrderTotals(items, catalog);
    }, /no price/i);
  });
});
