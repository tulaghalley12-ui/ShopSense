import express from 'express';
import Product from '../models/Product.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validateProduct } from '../middleware/validate.js';

const router = express.Router();

// GET all products with optional filters
router.get('/', async (req, res, next) => {
  try {
    const { category, search, availability, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { category: searchRegex }
      ];
    }

    if (availability === 'stock') {
      filter.stock = { $gt: 0 };
    } else if (availability === 'out') {
      filter.stock = 0;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) {
        delete filter.price;
      }
    }

    let query = Product.find(filter);

    // Sorting
    if (sort === 'low') {
      query = query.sort({ price: 1, id: 1 });
    } else if (sort === 'high') {
      query = query.sort({ price: -1, id: 1 });
    } else if (sort === 'az') {
      query = query.sort({ name: 1 });
    } else if (sort === 'za') {
      query = query.sort({ name: -1 });
    } else {
      query = query.sort({ id: 1 });
    }

    const products = await query.exec();
    res.json(products);
  } catch (error) {
    next(error);
  }
});

// GET single product by id
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid product id format.' });
    }

    const product = await Product.findOne({ id });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
});

// CREATE a product (Admin only)
router.post('/', authenticate, requireAdmin, validateProduct, async (req, res, next) => {
  try {
    let { id, name, brand, category, price, unit, stock, image, description } = req.body;

    if (!id) {
      const highest = await Product.findOne().sort({ id: -1 }).select('id').lean();
      id = highest && highest.id ? highest.id + 1 : 1;
    } else {
      const existing = await Product.findOne({ id: Number(id) });
      if (existing) {
        return res.status(409).json({ message: `A product with ID ${id} already exists.` });
      }
    }

    const product = new Product({
      id: Number(id),
      name,
      brand: brand || '',
      category,
      price: price !== undefined ? price : null,
      unit: unit || 'unit',
      stock: stock !== undefined ? stock : 0,
      image: image || '',
      description: description || ''
    });

    await product.save();
    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE a product (Admin only)
router.put('/:id', authenticate, requireAdmin, validateProduct, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid product id format.' });
    }

    const product = await Product.findOne({ id });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const fields = ['name', 'brand', 'category', 'price', 'unit', 'stock', 'image', 'description'];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    await product.save();
    res.json({
      success: true,
      message: 'Product updated successfully.',
      product
    });
  } catch (error) {
    next(error);
  }
});

// DELETE a product (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid product id format.' });
    }

    const product = await Product.findOneAndDelete({ id });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({
      success: true,
      message: `Product ${product.name} deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
});

export default router;
