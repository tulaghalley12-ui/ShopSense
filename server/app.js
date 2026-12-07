import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

const configuredClientOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedClientOrigins = new Set([
  'http://localhost:3000',
  'https://shopsence-client-5k24.vercel.app',
  ...configuredClientOrigins
]);

// Middlewares
app.use(cors({
  origin(origin, callback) {
    // Allow requests without an Origin header (for example, server-to-server calls).
    // Vercel preview deployments use unique subdomains under this project prefix.
    const isProjectPreview = /^https:\/\/shopsence-client-5k24-[a-z0-9-]+\.vercel\.app$/i.test(origin || '');
    callback(null, !origin || allowedClientOrigins.has(origin) || isProjectPreview);
  },
  credentials: true
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Fallback 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: `API endpoint ${req.method} ${req.originalUrl} not found.` });
});

// Centralized error handler
app.use(errorHandler);

export default app;
