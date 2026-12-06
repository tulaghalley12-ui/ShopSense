import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  },
  role: {
    type: String,
    enum: ['customer', 'admin'],
    default: 'customer'
  },
  phone: {
    type: String,
    default: '',
    trim: true
  },
  secondaryPhone: {
    type: String,
    default: '',
    trim: true
  },
  profilePicture: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    default: '',
    trim: true,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  address: {
    street: { type: String, default: 'Gyalpozhing College of Information Technology' },
    building: { type: String, default: '' },
    room: { type: String, default: '' }
  },
  billing: {
    preferredPaymentMethod: {
      type: String,
      enum: ['QR Payment', 'Direct Payment'],
      default: 'QR Payment'
    },
    bankName: { type: String, default: '', trim: true },
    accountLabel: { type: String, default: '', trim: true },
    billingAddress: { type: String, default: 'Gyalpozhing College of Information Technology', trim: true }
  },
  wishlist: {
    type: [Number],
    default: []
  },
  cart: {
    type: [{
      productId: { type: Number, required: true },
      quantity: { type: Number, required: true, min: 1 }
    }],
    default: []
  },
  preferences: {
    favoriteCategories: { type: [String], default: [] },
    deliveryPreference: {
      type: String,
      enum: ['Hostel Room Delivery', 'Campus Store Pickup'],
      default: 'Hostel Room Delivery'
    },
    preferredTimeSlot: { type: String, default: 'Anytime', trim: true },
    orderNotifications: { type: Boolean, default: true },
    notes: { type: String, default: '', trim: true, maxlength: [300, 'Preference notes cannot exceed 300 characters'] }
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

export default mongoose.model('User', userSchema);
