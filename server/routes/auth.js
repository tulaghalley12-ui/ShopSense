import express from 'express';
import User from '../models/User.js';
import { authenticate, generateToken } from '../middleware/auth.js';
import { validateRegister, validateLogin } from '../middleware/validate.js';

const router = express.Router();

// Register a new customer
router.post('/register', validateRegister, async (req, res, next) => {
  try {
    const { name, email, password, phone, address } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = new User({
      name,
      email,
      password,
      role: 'customer', // Always customer on public registration
      phone: phone || '',
      address: address || {}
    });

    await user.save();

    const token = generateToken(user);
    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user
    });
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', validateLogin, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user
    });
  } catch (error) {
    next(error);
  }
});

// Get current profile
router.get('/me', authenticate, async (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// Update profile
router.put('/me', authenticate, async (req, res, next) => {
  try {
    const { name, phone, address } = req.body;
    const user = req.user;

    if (name && typeof name === 'string' && name.trim()) {
      user.name = name.trim();
    }
    if (phone !== undefined) {
      user.phone = String(phone).trim();
    }
    if (address && typeof address === 'object') {
      user.address = {
        street: address.street ? String(address.street).trim() : user.address.street,
        building: address.building ? String(address.building).trim() : user.address.building,
        room: address.room ? String(address.room).trim() : user.address.room
      };
    }

    await user.save();
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user
    });
  } catch (error) {
    next(error);
  }
});

// Password reset request (returns simulated confirmation)
router.post('/reset-password', async (req, res) => {
  const { email } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'A valid email address is required.' });
  }

  // To protect account privacy, always return success message
  res.json({
    success: true,
    message: 'If an account exists with this email, a reset link has been dispatched.'
  });
});

export default router;
