import express from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET admin dashboard overview stats
router.get('/stats', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const [products, orders] = await Promise.all([
      Product.find().lean(),
      Order.find().sort({ createdAt: -1 }).lean()
    ]);

    const totalProducts = products.length;
    const categories = new Set(products.map(p => p.category)).size;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled').length;
    const completedOrders = orders.filter(o => o.orderStatus === 'Delivered').length;
    const inventoryItems = products.reduce((sum, p) => sum + (p.stock || 0), 0);
    const lowStockItems = products.filter(p => (p.stock || 0) < 10).length;
    const revenue = orders
      .filter(o => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + (o.total || 0), 0);

    const recentOrders = orders.slice(0, 10);
    const lowStockProducts = products.filter(p => (p.stock || 0) < 8).slice(0, 10);

    res.json({
      success: true,
      stats: {
        totalProducts,
        categories,
        totalOrders,
        pendingOrders,
        completedOrders,
        inventoryItems,
        lowStockItems,
        revenue
      },
      recentOrders,
      lowStockProducts
    });
  } catch (error) {
    next(error);
  }
});

export default router;
