import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { authenticate, requireAdmin, optionalAuth } from '../middleware/auth.js';
import { validateOrder } from '../middleware/validate.js';

const router = express.Router();

// Helper to generate a unique order number like QS-2026-0149
async function generateOrderNumber() {
  const year = new Date().getFullYear();
  const count = await Order.countDocuments();
  let candidateNum = count + 1;
  let orderNumber = `QS-${year}-${String(candidateNum).padStart(4, '0')}`;

  // Ensure collision avoidance
  while (await Order.exists({ orderNumber })) {
    candidateNum += 1;
    orderNumber = `QS-${year}-${String(candidateNum).padStart(4, '0')}`;
  }

  return orderNumber;
}

// POST create order
router.post('/', optionalAuth, validateOrder, async (req, res, next) => {
  try {
    const { customer, items, paymentMethod, notes } = req.body;

    // Trusted item derivation from DB
    const validatedItems = [];
    let subtotal = 0;
    const stockUpdates = [];

    for (const item of items) {
      const productId = Number(item.productId ?? item.id);
      const quantity = Number(item.quantity ?? item.qty);

      const product = await Product.findOne({ id: productId });
      if (!product) {
        return res.status(400).json({
          message: `Product with ID ${productId} does not exist in the catalog.`
        });
      }

      if (product.price === null || product.price === undefined) {
        return res.status(400).json({
          message: `Product "${product.name}" does not have an active price set.`
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Requested: ${quantity}, Available: ${product.stock}.`
        });
      }

      const itemTotal = product.price * quantity;
      subtotal += itemTotal;

      validatedItems.push({
        productId: product.id,
        name: product.name,
        brand: product.brand || '',
        category: product.category,
        unit: product.unit || '',
        price: product.price,
        quantity,
        itemTotal
      });

      stockUpdates.push({
        productId: product.id,
        newStock: product.stock - quantity
      });
    }

    // Apply delivery fee business rule: Free over Nu 500, else Nu 25
    const deliveryFee = subtotal >= 500 ? 0 : 25;
    const total = subtotal + deliveryFee;

    // Generate unique order number
    const orderNumber = await generateOrderNumber();

    // Deduct stock from database
    for (const update of stockUpdates) {
      await Product.updateOne({ id: update.productId }, { $set: { stock: update.newStock } });
    }

    const order = new Order({
      orderNumber,
      user: req.user ? req.user._id : null,
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim().toLowerCase(),
        phone: customer.phone.trim(),
        address: customer.address ? customer.address.trim() : '',
        building: customer.building ? customer.building.trim() : '',
        room: customer.room ? customer.room.trim() : ''
      },
      items: validatedItems,
      subtotal,
      deliveryFee,
      total,
      paymentMethod,
      // Truth in payment: Never claim payment is confirmed unless real payment provider confirms it
      paymentStatus: 'Pending',
      paymentProvider: null,
      orderStatus: 'Order Placed',
      notes: notes ? String(notes).trim() : ''
    });

    await order.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order
    });
  } catch (error) {
    next(error);
  }
});

// GET current logged-in user's orders
router.get('/my', authenticate, async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [
        { user: req.user._id },
        { 'customer.email': req.user.email }
      ]
    }).sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// GET orders (Admins see all; regular authenticated users see their own)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.$or = [
        { user: req.user._id },
        { 'customer.email': req.user.email }
      ];
    } else {
      if (req.query.status) {
        filter.orderStatus = req.query.status;
      }
      if (req.query.search) {
        const searchRegex = new RegExp(req.query.search.trim(), 'i');
        filter.$or = [
          { orderNumber: searchRegex },
          { 'customer.name': searchRegex },
          { 'customer.email': searchRegex }
        ];
      }
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// GET single order by orderNumber or _id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const param = req.params.id;
    let query;

    if (mongoose.Types.ObjectId.isValid(param)) {
      query = { _id: param };
    } else {
      query = { orderNumber: param };
    }

    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Role and ownership check
    if (req.user) {
      if (req.user.role !== 'admin') {
        const isOwner = (order.user && order.user.toString() === req.user._id.toString()) ||
          order.customer.email.toLowerCase() === req.user.email.toLowerCase();
        if (!isOwner) {
          return res.status(403).json({ message: 'Access denied to this order.' });
        }
      }
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
});

// UPDATE order status (Admin only)
router.put('/:id/status', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const param = req.params.id;
    const { orderStatus, paymentStatus } = req.body;

    const validOrderStatuses = [
      'Order Placed',
      'Payment Confirmed',
      'Preparing',
      'Ready',
      'Out for Delivery',
      'Delivered',
      'Cancelled'
    ];

    if (orderStatus && !validOrderStatuses.includes(orderStatus)) {
      return res.status(400).json({
        message: `Invalid order status. Allowed: ${validOrderStatuses.join(', ')}`
      });
    }

    let query = mongoose.Types.ObjectId.isValid(param) ? { _id: param } : { orderNumber: param };
    const order = await Order.findOne(query);

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    await order.save();

    res.json({
      success: true,
      message: `Order ${order.orderNumber} updated to ${order.orderStatus}.`,
      order
    });
  } catch (error) {
    next(error);
  }
});

// DELETE order (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const param = req.params.id;
    let query = mongoose.Types.ObjectId.isValid(param) ? { _id: param } : { orderNumber: param };

    const order = await Order.findOneAndDelete(query);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    res.json({
      success: true,
      message: `Order ${order.orderNumber} deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
});

export default router;
