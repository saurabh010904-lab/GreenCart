const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { isOwnerOrAdmin } = require('../middleware/auth');

const PAGE_SIZE = 20;

exports.listPage = catchAsync(async (req, res) => {
  const categories = await Category.find({ isActive: true, parent: null }).sort('displayOrder');
  res.render('products/listing', { title: 'Shop Groceries', categories, query: req.query });
});

exports.detailsPage = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category')
    .populate('createdBy', 'name');
  if (!product) return next(new AppError('Product not found', 404));

  const related = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
    isActive: true
  }).limit(8);

  const reviews = await Review.find({ product: product._id }).populate('user', 'name avatar').sort('-createdAt');
  const myReview = req.user ? reviews.find((r) => r.user._id.toString() === req.user._id.toString()) : null;
  const canManageProduct = isOwnerOrAdmin(req.user, product.createdBy?._id);

  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { $pull: { recentlyViewed: product._id } });
    await User.findByIdAndUpdate(req.user._id, { $push: { recentlyViewed: { $each: [product._id], $position: 0, $slice: 10 } } });
  }

  res.render('products/details', { title: product.name, product, related, reviews, myReview, canManageProduct });
});

exports.getProducts = catchAsync(async (req, res) => {
  const { category, minPrice, maxPrice, sort, page = 1, search, tag } = req.query;
  const filter = { isActive: true };

  if (category) filter.category = category;
  if (tag) filter.tags = tag;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (search) filter.$text = { $search: search };

  let sortOption = '-createdAt';
  if (sort === 'price-asc') sortOption = 'price';
  if (sort === 'price-desc') sortOption = '-price';
  if (sort === 'rating') sortOption = '-ratingsAverage';
  if (sort === 'popular') sortOption = '-ratingsCount';

  const skip = (Number(page) - 1) * PAGE_SIZE;
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(PAGE_SIZE).populate('category', 'name slug'),
    Product.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: { page: Number(page), pages: Math.ceil(total / PAGE_SIZE), total }
  });
});

exports.searchSuggestions = catchAsync(async (req, res) => {
  const q = req.query.q?.trim();
  if (!q || q.length < 2) return res.status(200).json({ success: true, results: [] });

  const results = await Product.find({
    isActive: true,
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { brand: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } }
    ]
  }).select('name slug images price mrp unit').limit(10);

  res.status(200).json({ success: true, results });
});

exports.addReview = catchAsync(async (req, res, next) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));

  const review = await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    { rating, comment },
    { upsert: true, new: true, runValidators: true }
  );

  res.status(201).json({ success: true, review });
});

exports.deleteReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) return next(new AppError('Review not found', 404));
  if (!isOwnerOrAdmin(req.user, review.user)) {
    return next(new AppError('You can only delete your own review', 403));
  }
  await Review.findOneAndDelete({ _id: review._id });
  res.status(200).json({ success: true, message: 'Review deleted' });
});

exports.sellPage = catchAsync(async (req, res, next) => {
  const categories = await Category.find({ isActive: true }).sort('displayOrder');
  let editingProduct = null;

  if (req.query.edit) {
    editingProduct = await Product.findById(req.query.edit);
    if (!editingProduct) return next(new AppError('Product not found', 404));
    if (!isOwnerOrAdmin(req.user, editingProduct.createdBy)) {
      return next(new AppError('You can only edit products you listed yourself', 403));
    }
  }

  res.render('products/sell', { title: editingProduct ? 'Edit Product' : 'List a Product', categories, editingProduct });
});

exports.myProductsPage = catchAsync(async (req, res) => {
  const products = await Product.find({ createdBy: req.user._id }).populate('category', 'name').sort('-createdAt');
  res.render('products/my-products', { title: 'My Listed Products', products });
});

exports.createProduct = catchAsync(async (req, res, next) => {
  const { name, description, brand, category, price, mrp, unit, stock } = req.body;
  if (!name || !category || !price || !mrp) {
    return next(new AppError('Name, category, price and MRP are required', 400));
  }

  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);
  const images = (req.files || []).map((f) => f.path);

  const product = await Product.create({
    name, slug, description, brand, category,
    price: Number(price),
    mrp: Number(mrp),
    unit: unit || '1 pc',
    stock: Number(stock) || 0,
    images: images.length ? images : ['/images/placeholder.svg'],
    createdBy: req.user._id
  });

  res.status(201).json({ success: true, product });
});

exports.updateProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));
  if (!isOwnerOrAdmin(req.user, product.createdBy)) {
    return next(new AppError('You can only edit products you listed yourself', 403));
  }

  const { name, description, brand, category, price, mrp, unit, stock } = req.body;
  if (name) product.name = name;
  if (description !== undefined) product.description = description;
  if (brand !== undefined) product.brand = brand;
  if (category) product.category = category;
  if (price) product.price = Number(price);
  if (mrp) product.mrp = Number(mrp);
  if (unit) product.unit = unit;
  if (stock !== undefined) product.stock = Number(stock);

  const newImages = (req.files || []).map((f) => f.path);
  if (newImages.length) product.images = newImages;

  await product.save();
  res.status(200).json({ success: true, product });
});

exports.deleteProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));
  if (!isOwnerOrAdmin(req.user, product.createdBy)) {
    return next(new AppError('You can only delete products you listed yourself', 403));
  }
  product.isActive = false;
  await product.save();
  res.status(200).json({ success: true, message: 'Product removed' });
});

exports.toggleWishlist = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const idx = user.wishlist.findIndex((id) => id.toString() === req.params.productId);
  let added;
  if (idx > -1) {
    user.wishlist.splice(idx, 1);
    added = false;
  } else {
    user.wishlist.push(req.params.productId);
    added = true;
  }
  await user.save({ validateBeforeSave: false });
  res.status(200).json({ success: true, added });
});

exports.wishlistPage = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  res.render('products/wishlist', { title: 'My Wishlist', products: user.wishlist });
});

