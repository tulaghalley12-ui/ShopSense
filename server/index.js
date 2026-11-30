import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './scripts/seed.js';
import Product from './models/Product.js';

const PORT = process.env.PORT || 5000;

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required. Please set it in server/.env');
  }

  await connectDB(uri);

  // Auto-seed demo catalog on startup if catalog is empty
  const count = await Product.countDocuments();
  if (count === 0) {
    console.log('No products found in database. Running initial seed...');
    await seedDatabase();
  }

  app.listen(PORT, () => {
    console.log(`Quick Shop backend running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exit(1);
});
