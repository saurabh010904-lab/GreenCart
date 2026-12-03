const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

const authController = require('../controllers/authController');
const productController = require('../controllers/productController');
const categoryController = require('../controllers/categoryController');
const cartController = require('../controllers/cartController');
const orderController = require('../controllers/orderController');
const userController = require('../controllers/userController');
const aiController = require('../controllers/aiController');
const { requireAuth } = require('../middleware/auth');
const { upload, processCloudinaryUpload } = require('../config/cloudinary');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many attempts, try again later' });
const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 15, message: 'Too many AI requests, slow down a bit' });

// ---- Auth ----
router.post('/auth/register', authLimiter, authController.register);
router.post('/auth/verify-otp', authLimiter, authController.verifyOtp);
router.post('/auth/resend-otp', authLimiter, authController.resendOtp);
router.post('/auth/login', authLimiter, authController.login);
router.post('/auth/logout', authController.logout);
router.post('/auth/forgot-password', authLimiter, authController.forgotPassword);
router.post('/auth/reset-password/:token', authLimiter, authController.resetPassword);

// ---- Categories ----
router.get('/categories', categoryController.getCategories);

// ---- Products (browsing) ----
router.get('/products', productController.getProducts);
router.get('/products/search', productController.searchSuggestions);

// ---- Products (user-listed CRUD) - any logged-in user can create;
// only the owner or an admin can edit/delete (enforced in the controller). ----
router.post('/products', requireAuth, upload.array('images', 5), processCloudinaryUpload('greencart/user-products'), productController.createProduct);
router.patch('/products/:id', requireAuth, upload.array('images', 5), processCloudinaryUpload('greencart/user-products'), productController.updateProduct);
router.delete('/products/:id', requireAuth, productController.deleteProduct);

// ---- Reviews ----
router.post('/products/:id/reviews', requireAuth, productController.addReview);
router.delete('/reviews/:reviewId', requireAuth, productController.deleteReview);

router.post('/wishlist/:productId', requireAuth, productController.toggleWishlist);

// ---- Cart ----
router.get('/cart', requireAuth, cartController.getCart);
router.post('/cart/add', requireAuth, cartController.addToCart);
router.patch('/cart/item/:itemId', requireAuth, cartController.updateQuantity);
router.delete('/cart/item/:itemId', requireAuth, cartController.removeItem);
router.patch('/cart/item/:itemId/save-for-later', requireAuth, cartController.toggleSaveForLater);
router.post('/cart/coupon', requireAuth, cartController.applyCoupon);
router.delete('/cart/coupon', requireAuth, cartController.removeCoupon);

// ---- Orders ----
router.post('/orders/razorpay/create', requireAuth, orderController.createRazorpayOrder);
router.post('/orders/place', requireAuth, orderController.placeOrder);
router.patch('/orders/:id/cancel', requireAuth, orderController.cancelOrder);

// ---- User / Addresses ----
router.patch('/users/me', requireAuth, userController.updateProfile);
router.post('/users/me/addresses', requireAuth, userController.addAddress);
router.patch('/users/me/addresses/:addressId', requireAuth, userController.updateAddress);
router.delete('/users/me/addresses/:addressId', requireAuth, userController.deleteAddress);

// ---- AI Features ----
router.post('/ai/assistant', requireAuth, aiLimiter, aiController.groceryAssistant);
router.post('/ai/recipe', requireAuth, aiLimiter, aiController.recipeGenerator);
router.post('/ai/meal-planner', requireAuth, aiLimiter, aiController.mealPlanner);
router.post('/ai/diet-recommendation', requireAuth, aiLimiter, aiController.dietRecommendation);
router.post('/ai/budget-planner', requireAuth, aiLimiter, aiController.budgetPlanner);
router.post('/ai/smart-cart', requireAuth, aiLimiter, aiController.smartCart);
router.post('/ai/recommendations', requireAuth, aiLimiter, aiController.productRecommendation);
router.post('/ai/search', aiLimiter, aiController.aiSearch);

module.exports = router;
