const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please enter shop name'],
    trim: true,
    maxlength: [100, 'Shop name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please enter shop description'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: true,
    enum: [
      'grocery', 'electronics', 'clothing', 'pharmacy', 
      'bakery', 'restaurant', 'hardware', 'stationery',
      'fruits-vegetables', 'dairy', 'meat-fish', 'sweets',
      'cosmetics', 'mobile-accessories', 'general-store', 'other'
    ]
  },
  logo: {
    type: String,
    default: ''
  },
  coverImage: {
    type: String,
    default: ''
  },
  images: [String],
  phone: {
    type: String,
    required: [true, 'Please enter shop phone number']
  },
  whatsapp: {
    type: String,
    default: ''
  },
  email: String,
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true }
  },
  // 🔑 Geospatial location for nearby search
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  // Delivery configuration
  deliveryRadius: {
    type: Number,
    default: 5, // km
    min: 1,
    max: 50
  },
  deliveryFee: {
    type: Number,
    default: 30
  },
  freeDeliveryAbove: {
    type: Number,
    default: 500
  },
  minOrderAmount: {
    type: Number,
    default: 100
  },
  // Operating hours
  operatingHours: {
    monday: { open: { type: String, default: '09:00' }, close: { type: String, default: '21:00' }, isOpen: { type: Boolean, default: true } },
    tuesday: { open: { type: String, default: '09:00' }, close: { type: String, default: '21:00' }, isOpen: { type: Boolean, default: true } },
    wednesday: { open: { type: String, default: '09:00' }, close: { type: String, default: '21:00' }, isOpen: { type: Boolean, default: true } },
    thursday: { open: { type: String, default: '09:00' }, close: { type: String, default: '21:00' }, isOpen: { type: Boolean, default: true } },
    friday: { open: { type: String, default: '09:00' }, close: { type: String, default: '21:00' }, isOpen: { type: Boolean, default: true } },
    saturday: { open: { type: String, default: '09:00' }, close: { type: String, default: '22:00' }, isOpen: { type: Boolean, default: true } },
    sunday: { open: { type: String, default: '10:00' }, close: { type: String, default: '20:00' }, isOpen: { type: Boolean, default: true } }
  },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  tags: [String],
  estimatedDeliveryTime: {
    type: String,
    default: '30-45 min'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// 🔑 2dsphere index for geospatial queries (nearby shop search)
shopSchema.index({ location: '2dsphere' });
shopSchema.index({ category: 1 });
shopSchema.index({ 'rating.average': -1 });
shopSchema.index({ isActive: 1 });

module.exports = mongoose.model('Shop', shopSchema);
