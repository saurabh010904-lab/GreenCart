const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  label: String,
  price: Number,
  mrp: Number,
  stock: { type: Number, default: 0 },
  sku: String
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, default: '' },
  brand: { type: String, default: '' },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  subCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  images: [{ type: String }],
  price: { type: Number, required: true },
  mrp: { type: Number, required: true },
  unit: { type: String, default: '1 pc' },
  variants: [variantSchema],
  stock: { type: Number, default: 0 },
  isInStock: { type: Boolean, default: true },
  nutrition: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    tags: [String]
  },
  ratingsAverage: { type: Number, default: 0, min: 0, max: 5 },
  ratingsCount: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  tags: [{ type: String }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text', brand: 'text' });
productSchema.index({ createdBy: 1 });

productSchema.pre('save', function (next) {
  this.isInStock = this.stock > 0;
  next();
});

module.exports = mongoose.model('Product', productSchema);

