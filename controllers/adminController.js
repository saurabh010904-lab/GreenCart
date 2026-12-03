const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const Banner = require('../models/Banner');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// ---------- Dashboard ----------
exports.dashboardPage = catchAsync(async (req, res) => {
  const [totalOrders, totalUsers, totalProducts, revenueAgg, recentOrders, lowStock] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } }
    ]),
    Order.find().sort('-createdAt').limit(8).populate('user', 'name email'),
    Product.find({ stock: { $lte: 10 }, isActive: true }).limit(8)
  ]);

  const revenue = revenueAgg[0]?.total || 0;

  // last 7 days revenue trend for chart
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const trend = await Order.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$grandTotal' },
        orders: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  res.render('admin/dashboard', {
    title: 'Admin Dashboard',
    layout: false,
    stats: { totalOrders, totalUsers, totalProducts, revenue },
    recentOrders,
    lowStock,
    trend
  });
});

// ---------- Products ----------
exports.productsPage = catchAsync(async (req, res) => {
  const products = await Product.find().populate('category', 'name').sort('-createdAt');
  const categories = await Category.find();
  res.render('admin/products', { title: 'Manage Products', products, categories });
});

exports.createProduct = catchAsync(async (req, res) => {
  const images = (req.files || []).map((f) => f.path);
  const product = await Product.create({ ...req.body, images });
  res.status(201).json({ success: true, product });
});

exports.updateProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));
  const images = (req.files || []).map((f) => f.path);
  Object.assign(product, req.body);
  if (images.length) product.images.push(...images);
  await product.save();
  res.status(200).json({ success: true, product });
});

exports.deleteProduct = catchAsync(async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, { isActive: false });
  res.status(200).json({ success: true, message: 'Product deactivated' });
});

// ---------- Categories ----------
exports.categoriesPage = catchAsync(async (req, res) => {
  const categories = await Category.find().populate('parent', 'name').sort('displayOrder');
  res.render('admin/categories', { title: 'Manage Categories', categories });
});

exports.createCategory = catchAsync(async (req, res) => {
  const image = req.file?.path || '';
  const category = await Category.create({ ...req.body, image });
  res.status(201).json({ success: true, category });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found', 404));
  if (req.file?.path) req.body.image = req.file.path;
  Object.assign(category, req.body);
  await category.save();
  res.status(200).json({ success: true, category });
});

exports.deleteCategory = catchAsync(async (req, res) => {
  await Category.findByIdAndUpdate(req.params.id, { isActive: false });
  res.status(200).json({ success: true, message: 'Category deactivated' });
});

// ---------- Orders ----------
exports.ordersPage = catchAsync(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort('-createdAt');
  res.render('admin/orders', { title: 'Manage Orders', orders });
});

exports.updateOrderStatus = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found', 404));
  order.orderStatus = req.body.status;
  order.statusHistory.push({ status: req.body.status });
  await order.save();
  res.status(200).json({ success: true, order });
});

// ---------- Users ----------
exports.usersPage = catchAsync(async (req, res) => {
  const users = await User.find({ role: 'user' }).sort('-createdAt');
  res.render('admin/users', { title: 'Manage Users', users });
});

exports.toggleBlockUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found', 404));
  user.isBlocked = !user.isBlocked;
  await user.save({ validateBeforeSave: false });
  res.status(200).json({ success: true, isBlocked: user.isBlocked });
});

// ---------- Coupons ----------
exports.couponsPage = catchAsync(async (req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  res.render('admin/coupons', { title: 'Manage Coupons', coupons });
});

exports.createCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, coupon });
});

exports.deleteCoupon = catchAsync(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, message: 'Coupon deleted' });
});

// ---------- Banners ----------
exports.bannersPage = catchAsync(async (req, res) => {
  const banners = await Banner.find().sort('displayOrder');
  res.render('admin/banners', { title: 'Manage Banners', banners });
});

exports.createBanner = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new AppError('Banner image is required', 400));
  const banner = await Banner.create({ ...req.body, image: req.file.path });
  res.status(201).json({ success: true, banner });
});

exports.deleteBanner = catchAsync(async (req, res) => {
  await Banner.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, message: 'Banner deleted' });
});
