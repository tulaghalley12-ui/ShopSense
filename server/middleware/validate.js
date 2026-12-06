export function validateRegister(req, res, next) {
  let { name, email, password } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'Full name is required.' });
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ message: 'Email address is required.' });
  }

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  if (!password || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
  }

  // Sanitize
  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  delete req.body.role; // Never trust role supplied by browser

  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({ message: 'Password is required.' });
  }

  req.body.email = email.trim().toLowerCase();
  next();
}

export function validateProduct(req, res, next) {
  const { name, category, price, stock } = req.body;

  if (req.method === 'POST') {
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Product name is required.' });
    }
    if (!category || typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({ message: 'Category is required.' });
    }
  }

  if (price !== undefined && price !== null && price !== '') {
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      return res.status(400).json({ message: 'Price must be a non-negative number.' });
    }
    req.body.price = numPrice;
  } else if (price === '' || price === null) {
    req.body.price = null;
  }

  if (stock !== undefined && stock !== null && stock !== '') {
    const numStock = Number(stock);
    if (!Number.isInteger(numStock) || numStock < 0) {
      return res.status(400).json({ message: 'Stock must be a non-negative integer.' });
    }
    req.body.stock = numStock;
  }

  if (req.body.name) req.body.name = String(req.body.name).trim();
  if (req.body.category) req.body.category = String(req.body.category).trim();
  if (req.body.brand) req.body.brand = String(req.body.brand).trim();
  if (req.body.unit) req.body.unit = String(req.body.unit).trim();
  if (req.body.image) req.body.image = String(req.body.image).trim();
  if (req.body.description) req.body.description = String(req.body.description).trim();

  next();
}

export function validateOrder(req, res, next) {
  const { customer, items, paymentMethod } = req.body;

  if (!customer || typeof customer !== 'object') {
    return res.status(400).json({ message: 'Customer information is required.' });
  }

  const { name, email, phone } = customer;
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'Customer name is required.' });
  }

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
    return res.status(400).json({ message: 'A valid customer email is required.' });
  }

  if (!phone || typeof phone !== 'string' || !phone.trim()) {
    return res.status(400).json({ message: 'Customer phone number is required.' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Order must contain at least one item.' });
  }

  for (const item of items) {
    const productId = Number(item.productId ?? item.id);
    const quantity = Number(item.quantity ?? item.qty);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: 'Each item must have a valid product id.' });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ message: 'Item quantity must be at least 1.' });
    }
  }

  const validPaymentMethods = ['QR Payment', 'Direct Payment'];
  if (!paymentMethod || !validPaymentMethods.includes(paymentMethod)) {
    return res.status(400).json({
      message: `Payment method must be one of: ${validPaymentMethods.join(', ')}`
    });
  }

  // Never trust client-supplied totals or prices
  delete req.body.total;
  delete req.body.subtotal;
  delete req.body.deliveryFee;
  delete req.body.orderStatus;
  delete req.body.paymentStatus;

  next();
}
