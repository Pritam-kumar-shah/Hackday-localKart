const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please enter product name'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Please enter product description'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Please enter product price'],
    min: [0, 'Price cannot be negative']
  },
  mrp: {
    type: Number,
    required: [true, 'Please enter MRP']
  },
  discount: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'grocery', 'electronics', 'clothing', 'pharmacy',
      'bakery', 'fruits-vegetables', 'dairy', 'meat-fish',
      'snacks', 'beverages', 'personal-care', 'household',
      'stationery', 'mobile-accessories', 'sweets', 'other'
    ]
  },
  subcategory: String,
  images: [{
    type: String,
    default: 'https://images.unsplash.com/photo-1605908502724-9060658a3fa0?w=400&q=80'
  }],
  unit: {
    type: String,
    default: 'piece',
    enum: ['piece', 'kg', 'gram', 'liter', 'ml', 'dozen', 'pack', 'box', 'meter']
  },
  stock: {
    type: Number,
    required: [true, 'Please enter stock quantity'],
    default: 0,
    min: [0, 'Stock cannot be negative']
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  tags: [String],
  isFeatured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

productSchema.index({ shop: 1, category: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ price: 1 });
productSchema.index({ isFeatured: 1 });

module.exports = mongoose.model('Product', productSchema);
