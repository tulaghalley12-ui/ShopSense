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

export function applyProfileUpdates(user, body) {
  const {
    name,
    phone,
    secondaryPhone,
    bio,
    profilePicture,
    address,
    billing,
    wishlist,
    preferences
  } = body || {};

  if (name && typeof name === 'string' && name.trim()) {
    user.name = name.trim();
  }
  if (phone !== undefined) {
    user.phone = String(phone).trim();
  }
  if (secondaryPhone !== undefined) {
    user.secondaryPhone = String(secondaryPhone).trim();
  }
  if (bio !== undefined) {
    user.bio = String(bio).trim().slice(0, 500);
  }
  if (profilePicture !== undefined) {
    const pic = String(profilePicture).trim();
    if (pic && !pic.startsWith('data:image/') && !/^https?:\/\//i.test(pic)) {
      const err = new Error('Profile picture must be a valid image upload or HTTP(S) URL.');
      err.status = 400;
      throw err;
    }
    if (pic.length > 1_500_000) {
      const err = new Error('Profile picture is too large. Please choose a smaller image.');
      err.status = 400;
      throw err;
    }
    user.profilePicture = pic;
  }
  if (address && typeof address === 'object') {
    user.address = {
      street: address.street !== undefined ? String(address.street).trim() : (user.address?.street || ''),
      building: address.building !== undefined ? String(address.building).trim() : (user.address?.building || ''),
      room: address.room !== undefined ? String(address.room).trim() : (user.address?.room || '')
    };
    if (typeof user.markModified === 'function') user.markModified('address');
  }
  if (billing && typeof billing === 'object') {
    const allowedMethods = ['QR Payment', 'Direct Payment'];
    const method = allowedMethods.includes(billing.preferredPaymentMethod)
      ? billing.preferredPaymentMethod
      : (user.billing?.preferredPaymentMethod || 'QR Payment');
    user.billing = {
      preferredPaymentMethod: method,
      bankName: billing.bankName !== undefined ? String(billing.bankName).trim() : (user.billing?.bankName || ''),
      accountLabel: billing.accountLabel !== undefined ? String(billing.accountLabel).trim() : (user.billing?.accountLabel || ''),
      billingAddress: billing.billingAddress !== undefined ? String(billing.billingAddress).trim() : (user.billing?.billingAddress || '')
    };
    if (typeof user.markModified === 'function') user.markModified('billing');
  }
  if (Array.isArray(wishlist)) {
    user.wishlist = [...new Set(
      wishlist.map(Number).filter((id) => Number.isInteger(id) && id > 0)
    )];
    if (typeof user.markModified === 'function') user.markModified('wishlist');
  }
  if (preferences && typeof preferences === 'object') {
    const allowedDelivery = ['Hostel Room Delivery', 'Campus Store Pickup'];
    user.preferences = {
      favoriteCategories: Array.isArray(preferences.favoriteCategories)
        ? preferences.favoriteCategories.map((c) => String(c).trim()).filter(Boolean)
        : (user.preferences?.favoriteCategories || []),
      deliveryPreference: allowedDelivery.includes(preferences.deliveryPreference)
        ? preferences.deliveryPreference
        : (user.preferences?.deliveryPreference || 'Hostel Room Delivery'),
      preferredTimeSlot: preferences.preferredTimeSlot !== undefined
        ? String(preferences.preferredTimeSlot).trim()
        : (user.preferences?.preferredTimeSlot || 'Anytime'),
      orderNotifications: preferences.orderNotifications !== undefined
        ? Boolean(preferences.orderNotifications)
        : (user.preferences?.orderNotifications ?? true),
      notes: preferences.notes !== undefined
        ? String(preferences.notes).trim().slice(0, 300)
        : (user.preferences?.notes || '')
    };
    if (typeof user.markModified === 'function') user.markModified('preferences');
  }

  return user;
}

// Update profile
router.put('/me', authenticate, async (req, res, next) => {
  try {
    const user = req.user;
    applyProfileUpdates(user, req.body);

    await user.save();
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    next(error);
  }
});

// Persist cart items for authenticated user
router.put('/cart', authenticate, async (req, res, next) => {
  try {
    const { items } = req.body;
    const normalized = [];

    if (Array.isArray(items)) {
      for (const entry of items) {
        const productId = Number(entry?.productId);
        const quantity = Number(entry?.quantity);
        if (Number.isInteger(productId) && productId > 0 && Number.isInteger(quantity) && quantity > 0) {
          normalized.push({ productId, quantity });
        }
      }
    } else if (items && typeof items === 'object') {
      for (const [key, val] of Object.entries(items)) {
        const productId = Number(key);
        const quantity = Number(val);
        if (Number.isInteger(productId) && productId > 0 && Number.isInteger(quantity) && quantity > 0) {
          normalized.push({ productId, quantity });
        }
      }
    }

    const user = req.user;
    user.cart = normalized;
    if (typeof user.markModified === 'function') user.markModified('cart');
    await user.save();

    res.json({
      success: true,
      cart: user.cart,
      user
    });
  } catch (error) {
    next(error);
  }
});

// Toggle a product in the user's wishlist
router.put('/wishlist', authenticate, async (req, res, next) => {
  try {
    const productId = Number(req.body.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: 'Valid productId is required.' });
    }

    const user = req.user;
    const current = Array.isArray(user.wishlist) ? user.wishlist : [];
    const exists = current.includes(productId);
    user.wishlist = exists
      ? current.filter((id) => id !== productId)
      : [...current, productId];

    await user.save();
    res.json({
      success: true,
      added: !exists,
      wishlist: user.wishlist,
      user
    });
  } catch (error) {
    next(error);
  }
});

// Change password (Login & Security)
router.put('/password', authenticate, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || typeof currentPassword !== 'string') {
      return res.status(400).json({ message: 'Current password is required.' });
    }
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters long.' });
    }

    const user = req.user;
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully.'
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
