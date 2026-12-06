import 'dotenv/config';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { demoInventory } from '../data/demoCatalog.js';

export async function seedDatabase() {
  console.log('--- Starting Database Seeding ---');

  // 1. Seed Products idempotently
  const bulkOps = demoInventory.map((prod) => ({
    updateOne: {
      filter: { id: prod.id },
      update: { $set: prod },
      upsert: true
    }
  }));

  const productResult = await Product.bulkWrite(bulkOps);
  console.log(`Products seeded: ${productResult.upsertedCount} inserted, ${productResult.modifiedCount} updated, total catalog: ${demoInventory.length}`);

  // 2. Seed Default Admin User if not existing
  const adminEmail = 'admin@quickshop.bt';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = new User({
      name: 'Admin QuickShop',
      email: adminEmail,
      password: 'AdminPassword123!',
      role: 'admin',
      phone: '+975 17 000 001'
    });
    await admin.save();
    console.log(`Default admin user created: ${adminEmail}`);
  } else {
    // Ensure role is admin
    if (admin.role !== 'admin') {
      admin.role = 'admin';
      await admin.save();
    }
    console.log(`Admin user verified: ${adminEmail}`);
  }

  // 3. Seed Default Demo Student if not existing
  const studentEmail = 'karma@college.edu.bt';
  let student = await User.findOne({ email: studentEmail });
  if (!student) {
    student = new User({
      name: 'Karma Dorji',
      email: studentEmail,
      password: 'StudentPassword123!',
      role: 'customer',
      phone: '',
      address: {
        street: 'Gyalpozhing College of Information Technology',
        building: 'Block B',
        room: 'B - 204'
      }
    });
    await student.save();
    console.log(`Default demo student created: ${studentEmail}`);
  } else {
    console.log(`Demo student verified: ${studentEmail}`);
  }

  // 4. Seed Initial Sample Orders if orders collection is empty
  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    const p1 = await Product.findOne({ id: 20 }); // Amul Butter
    const p2 = await Product.findOne({ id: 9 });  // Atta
    const p3 = await Product.findOne({ id: 111 }); // Ocean Gel Pen

    const sampleOrders = [
      {
        orderNumber: 'QS-2026-0148',
        user: student._id,
        customer: {
          name: 'Karma Dorji',
          email: 'karma@college.edu.bt',
          phone: '+975 17 456 789',
          address: 'Gyalpozhing College of Information Technology',
          building: 'Block B',
          room: 'B - 204'
        },
        items: [
          {
            productId: p1?.id || 20,
            name: p1?.name || 'Amul Butter',
            brand: p1?.brand || 'Amul',
            category: p1?.category || 'Dairy & Protein',
            unit: p1?.unit || 'kg',
            price: p1?.price || 285,
            quantity: 2,
            itemTotal: (p1?.price || 285) * 2
          },
          {
            productId: p2?.id || 9,
            name: p2?.name || 'Atta',
            brand: p2?.brand || 'Fresh Mill',
            category: p2?.category || 'Staples & Grains',
            unit: p2?.unit || '1kg',
            price: p2?.price || 60,
            quantity: 2,
            itemTotal: (p2?.price || 60) * 2
          },
          {
            productId: p3?.id || 111,
            name: p3?.name || 'Ocean Gel Pen',
            brand: p3?.brand || 'Ocean',
            category: p3?.category || 'Stationery',
            unit: p3?.unit || 'piece',
            price: p3?.price || 15,
            quantity: 1,
            itemTotal: (p3?.price || 15) * 1
          }
        ],
        subtotal: 705,
        deliveryFee: 0,
        total: 705,
        paymentMethod: 'QR Payment',
        paymentStatus: 'Pending',
        orderStatus: 'Preparing',
        notes: 'Please drop at Hostel reception'
      },
      {
        orderNumber: 'QS-2026-0147',
        user: null,
        customer: {
          name: 'Wangchuk Rabten',
          email: 'wangchuk@college.edu.bt',
          phone: '+975 17 111 222',
          address: 'Royal University Campus',
          building: 'Hostel Block A',
          room: 'A-101'
        },
        items: [
          {
            productId: 1,
            name: 'Royal Raj Bhog Rice',
            brand: 'Royal Raj Bhog',
            category: 'Staples & Grains',
            unit: '50kg',
            price: 1050,
            quantity: 1,
            itemTotal: 1050
          }
        ],
        subtotal: 1050,
        deliveryFee: 0,
        total: 1050,
        paymentMethod: 'Direct Payment',
        paymentStatus: 'Pending',
        orderStatus: 'Ready'
      },
      {
        orderNumber: 'QS-2026-0146',
        user: null,
        customer: {
          name: 'Yonten Chogyal',
          email: 'yonten@college.edu.bt',
          phone: '+975 17 333 444',
          address: 'Faculty Quarters',
          building: 'Quarter C',
          room: 'C-02'
        },
        items: [
          {
            productId: 6,
            name: 'Masoor Dal',
            brand: 'Local Select',
            category: 'Staples & Grains',
            unit: 'kg',
            price: 120,
            quantity: 2,
            itemTotal: 240
          }
        ],
        subtotal: 240,
        deliveryFee: 25,
        total: 265,
        paymentMethod: 'QR Payment',
        paymentStatus: 'Pending',
        orderStatus: 'Delivered'
      }
    ];

    await Order.insertMany(sampleOrders);
    console.log(`Initial demo orders seeded (${sampleOrders.length} orders).`);
  }

  console.log('--- Database Seeding Complete ---');
}

// If run directly from terminal
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI is required. Please set it in server/.env or export it.');
    process.exit(1);
  }

  mongoose.connect(uri)
    .then(async () => {
      await seedDatabase();
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}
