const crypto = require('crypto');
const Razorpay = require('razorpay');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { buildOrderSummary } = require('../utils/pricing');

const razorpay = process.env.RAZORPAY_KEY_ID
  ? new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
  : null;

function generateOrderNumber() {
  return 'GC' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 900 + 100);
}

exports.checkoutPage = catchAsync(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.filter((i) => !i.savedForLater).length === 0) {
    return res.redirect('/cart');
  }
  const activeItems = cart.items.filter((i) => !i.savedForLater);
  let coupon = null;
  if (cart.couponCode) coupon = await Coupon.findOne({ code: cart.couponCode });
  const summary = buildOrderSummary(activeItems, coupon);

  res.render('cart/checkout', {
    title: 'Checkout',
    addresses: req.user.addresses,
    activeItems,
    summary,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || ''
  });
});

// POST /api/orders/razorpay/create - creates a Razorpay order for the current cart total
exports.createRazorpayOrder = catchAsync(async (req, res, next) => {
  if (!razorpay) return next(new AppError('Payment gateway not configured', 500));

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  const activeItems = cart.items.filter((i) => !i.savedForLater);
  let coupon = null;
  if (cart.couponCode) coupon = await Coupon.findOne({ code: cart.couponCode });
  const summary = buildOrderSummary(activeItems, coupon);

  const rpOrder = await razorpay.orders.create({
    amount: Math.round(summary.grandTotal * 100), // paise
    currency: 'INR',
    receipt: generateOrderNumber()
  });

  res.status(200).json({ success: true, order: rpOrder, summary });
});

// POST /api/orders/place - finalizes order after COD selection or Razorpay payment success
exports.placeOrder = catchAsync(async (req, res, next) => {
  const { addressId, paymentMethod, razorpay: rpDetails } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  const activeItems = cart.items.filter((i) => !i.savedForLater);
  if (activeItems.length === 0) return next(new AppError('Your cart is empty', 400));

  const address = req.user.addresses.find((a) => a._id.toString() === addressId);
  if (!address) return next(new AppError('Please select a valid delivery address', 400));

  let coupon = null;
  if (cart.couponCode) coupon = await Coupon.findOne({ code: cart.couponCode });
  const summary = buildOrderSummary(activeItems, coupon);

  if (paymentMethod === 'RAZORPAY') {
    if (!rpDetails?.orderId || !rpDetails?.paymentId || !rpDetails?.signature) {
      return next(new AppError('Payment verification details missing', 400));
    }
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${rpDetails.orderId}|${rpDetails.paymentId}`)
      .digest('hex');
    if (expectedSignature !== rpDetails.signature) {
      return next(new AppError('Payment verification failed', 400));
    }
  }

  // Verify and decrement stock
  for (const item of activeItems) {
    const product = await Product.findById(item.product._id);
    if (!product || product.stock < item.quantity) {
      return next(new AppError(`${item.product.name} is out of stock`, 400));
    }
  }
  for (const item of activeItems) {
    await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
  }

  const order = await Order.create({
    user: req.user._id,
    orderNumber: generateOrderNumber(),
    items: activeItems.map((i) => ({
      product: i.product._id,
      name: i.product.name,
      image: i.product.images?.[0] || '',
      variantLabel: i.variantLabel,
      price: i.price,
      quantity: i.quantity
    })),
    address: {
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode
    },
    itemsTotal: summary.itemsTotal,
    deliveryCharge: summary.deliveryCharge,
    gstAmount: summary.gstAmount,
    couponDiscount: summary.couponDiscount,
    grandTotal: summary.grandTotal,
    paymentMethod,
    paymentStatus: paymentMethod === 'RAZORPAY' ? 'paid' : 'pending',
    razorpay: paymentMethod === 'RAZORPAY' ? {
      orderId: rpDetails.orderId, paymentId: rpDetails.paymentId, signature: rpDetails.signature
    } : undefined,
    statusHistory: [{ status: 'placed' }]
  });

  if (coupon) await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });

  cart.items = cart.items.filter((i) => i.savedForLater);
  cart.couponCode = null;
  cart.couponDiscount = 0;
  await cart.save();

  res.status(201).json({ success: true, orderId: order._id, orderNumber: order.orderNumber });
});

exports.orderSuccessPage = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Order not found', 404));
  }
  res.render('cart/order-success', { title: 'Order Confirmed', order });
});

exports.myOrdersPage = catchAsync(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  res.render('cart/my-orders', { title: 'My Orders', orders });
});

exports.orderDetailsPage = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Order not found', 404));
  }
  res.render('cart/order-details', { title: `Order #${order.orderNumber}`, order });
});

// PATCH /api/orders/:id/cancel
exports.cancelOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Order not found', 404));
  }
  if (['delivered', 'cancelled', 'out_for_delivery'].includes(order.orderStatus)) {
    return next(new AppError('This order can no longer be cancelled', 400));
  }
  order.orderStatus = 'cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  order.statusHistory.push({ status: 'cancelled' });
  await order.save();

  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  res.status(200).json({ success: true, message: 'Order cancelled' });
});
