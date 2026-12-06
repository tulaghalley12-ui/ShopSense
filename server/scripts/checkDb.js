import 'dotenv/config';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

async function runCheck() {
  const uri = process.env.MONGODB_URI;
  const maskedUri = uri ? uri.replace(/:([^:@]+)@/, ':****@') : 'UNDEFINED';
  console.log(`Target MongoDB URI: ${maskedUri}`);

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`[PASS] Connected successfully to host: ${conn.connection.host}`);
    console.log(`[PASS] Database name: ${conn.connection.name}`);

    // Create temporary collection for CRUD test
    const TestSchema = new mongoose.Schema({
      testKey: String,
      status: String,
      counter: Number
    }, { timestamps: true });

    const TestDoc = mongoose.model('ConnectionTest', TestSchema);

    // 1. CREATE test
    console.log('\n1. Testing CREATE operation...');
    const created = await TestDoc.create({
      testKey: 'CRUD_VERIFICATION_CHECK',
      status: 'Initial',
      counter: 1
    });
    console.log(`   [PASS] Created document with _id: ${created._id}`);

    // 2. READ test
    console.log('\n2. Testing READ operation...');
    const readDoc = await TestDoc.findById(created._id);
    if (!readDoc || readDoc.testKey !== 'CRUD_VERIFICATION_CHECK') {
      throw new Error('Read document mismatch or document not found');
    }
    console.log(`   [PASS] Read verified: testKey = "${readDoc.testKey}", counter = ${readDoc.counter}`);

    // 3. UPDATE test
    console.log('\n3. Testing UPDATE operation...');
    await TestDoc.updateOne(
      { _id: created._id },
      { $set: { status: 'Updated', counter: 42 } }
    );
    const updatedDoc = await TestDoc.findById(created._id);
    if (updatedDoc.status !== 'Updated' || updatedDoc.counter !== 42) {
      throw new Error('Update verification failed');
    }
    console.log(`   [PASS] Update verified: status = "${updatedDoc.status}", counter = ${updatedDoc.counter}`);

    // 4. DELETE test
    console.log('\n4. Testing DELETE operation...');
    await TestDoc.deleteOne({ _id: created._id });
    const deletedCheck = await TestDoc.findById(created._id);
    if (deletedCheck !== null) {
      throw new Error('Delete verification failed, document still exists');
    }
    console.log(`   [PASS] Delete verified: document no longer exists in database`);

    // 5. Inspect application models in database
    console.log('\n5. Inspecting application collections in MongoDB:');
    const [productsCount, ordersCount, usersCount] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments()
    ]);
    console.log(`   - Products collection count: ${productsCount}`);
    console.log(`   - Orders collection count: ${ordersCount}`);
    console.log(`   - Users collection count: ${usersCount}`);

    console.log('\n=== ALL MONGODB CRUD OPERATIONS VERIFIED SUCCESSFULLY ===\n');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('\n[FAIL] MongoDB connection/CRUD error:', error.message);
    process.exit(1);
  }
}

runCheck();
