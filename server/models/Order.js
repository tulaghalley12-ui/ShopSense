import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: {
    type: Number,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  brand: {
    type: String,
    default: '',
    trim: true
  },
  category: {
    type: String,
    default: '',
    trim: true
  },
  unit: {
    type: String,
    default: '',
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  itemTotal: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  customer: {
    name: { type: String, required: [true, 'Customer name is required'], trim: true },
    email: { type: String, required: [true, 'Customer email is required'], trim: true, lowercase: true },
    phone: { type: String, required: [true, 'Customer phone number is required'], trim: true },
    address: { type: String, default: '', trim: true },
    building: { type: String, default: '', trim: true },
    room: { type: String, default: '', trim: true }
  },
  items: {
    type: [orderItemSchema],
    validate: {
      validator: function (val) {
        return Array.isArray(val) && val.length > 0;
      },
      message: 'Order must contain at least one item'
    }
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  deliveryFee: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: ['QR Payment', 'Direct Payment']
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Awaiting Confirmation', 'Payment Processing', 'Paid', 'Failed'],
    default: 'Pending'
  },
  paymentProvider: {
    type: String,
    default: null
  },
  orderStatus: {
    type: String,
    enum: [
      'Order Placed',
      'Payment Confirmed',
      'Preparing',
      'Ready',
      'Out for Delivery',
      'Delivered',
      'Cancelled'
    ],
    default: 'Order Placed'
  },
  notes: {
    type: String,
    default: '',
    trim: true
  }
}, {
  timestamps: true
});

orderSchema.methods.toJSON = function () {
  const obj = this.toObject();
  const { __v, ...rest } = obj;
  return rest;
};

export default mongoose.model('Order', orderSchema);
