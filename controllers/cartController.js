const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { buildOrderSummary } = require('../utils/pricing');

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

exports.cartPage = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  await cart.populate('items.product');
  const activeItems = cart.items.filter((i) => !i.savedForLater);
  const savedItems = cart.items.filter((i) => i.savedForLater);
  const summary = buildOrderSummary(activeItems);
  res.render('cart/cart', { title: 'Your Cart', cart, activeItems, savedItems, summary });
});

// GET /api/cart
exports.getCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  await cart.populate('items.product');
  const activeItems = cart.items.filter((i) => !i.savedForLater);
  const summary = buildOrderSummary(activeItems);
  res.status(200).json({ success: true, cart, summary });
});

// POST /api/cart/add
exports.addToCart = catchAsync(async (req, res, next) => {
  const { productId, variantLabel, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) return next(new AppError('Product not available', 404));

  let price = product.price;
  if (variantLabel) {
    const variant = product.variants.find((v) => v.label === variantLabel);
    if (variant) price = variant.price;
  }

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find(
    (i) => i.product.toString() === productId && i.variantLabel === (variantLabel || null) && !i.savedForLater
  );

  if (existing) {
    existing.quantity += Number(quantity);
  } else {
    cart.items.push({ product: productId, variantLabel: variantLabel || null, price, quantity: Number(quantity) });
  }
  await cart.save();
  res.status(200).json({ success: true, message: 'Added to cart', itemCount: cart.items.filter(i => !i.savedForLater).length });
});

// PATCH /api/cart/item/:itemId
exports.updateQuantity = catchAsync(async (req, res, next) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError('Cart item not found', 404));

  if (quantity <= 0) {
    item.deleteOne();
  } else {
    item.quantity = quantity;
  }
  await cart.save();
  res.status(200).json({ success: true, message: 'Cart updated' });
});

// DELETE /api/cart/item/:itemId
exports.removeItem = catchAsync(async (req, res, next) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError('Cart item not found', 404));
  item.deleteOne();
  await cart.save();
  res.status(200).json({ success: true, message: 'Item removed' });
});

// PATCH /api/cart/item/:itemId/save-for-later
exports.toggleSaveForLater = catchAsync(async (req, res, next) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError('Cart item not found', 404));
  item.savedForLater = !item.savedForLater;
  await cart.save();
  res.status(200).json({ success: true, savedForLater: item.savedForLater });
});

// POST /api/cart/coupon
exports.applyCoupon = catchAsync(async (req, res, next) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({ code: code?.toUpperCase(), isActive: true, expiresAt: { $gt: Date.now() } });
  if (!coupon) return next(new AppError('Invalid or expired coupon code', 400));
  if (coupon.usedCount >= coupon.usageLimit) return next(new AppError('Coupon usage limit reached', 400));

  const cart = await getOrCreateCart(req.user._id);
  await cart.populate('items.product');
  const activeItems = cart.items.filter((i) => !i.savedForLater);
  const summary = buildOrderSummary(activeItems, coupon);

  if (summary.couponDiscount === 0) {
    return next(new AppError(`Minimum order value of Rs.${coupon.minOrderValue} required for this coupon`, 400));
  }

  cart.couponCode = coupon.code;
  cart.couponDiscount = summary.couponDiscount;
  await cart.save();

  res.status(200).json({ success: true, message: 'Coupon applied', summary });
});

// DELETE /api/cart/coupon
exports.removeCoupon = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.couponCode = null;
  cart.couponDiscount = 0;
  await cart.save();
  res.status(200).json({ success: true, message: 'Coupon removed' });
});
