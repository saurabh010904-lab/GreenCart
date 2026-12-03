const express = require('express');
const router = express.Router();
const pageController = require('../controllers/pageController');
const productController = require('../controllers/productController');
const categoryController = require('../controllers/categoryController');
const cartController = require('../controllers/cartController');
const orderController = require('../controllers/orderController');
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

// Core
router.get('/', pageController.home);
router.get('/contact', pageController.contactPage);
router.get('/about', pageController.aboutPage);
router.get('/faq', pageController.faqPage);
router.get('/privacy-policy', pageController.privacyPage);
router.get('/terms', pageController.termsPage);
router.get('/ai-tools', pageController.aiToolsPage);

// Auth pages
router.get('/login', authController.loginPage);
router.get('/signup', authController.registerPage);
router.get('/forgot-password', authController.forgotPasswordPage);
router.get('/verify-otp', authController.otpPage);
router.get('/reset-password/:token', authController.resetPasswordPage);

// Categories & products
router.get('/categories', categoryController.categoriesPage);
router.get('/category/:slug', categoryController.categoryProductsPage);
router.get('/products', productController.listPage);
router.get('/products/:slug', productController.detailsPage);
router.get('/search', (req, res) => res.render('products/search', { title: 'Search Results', q: req.query.q || '' }));

// Cart / checkout / orders (protected)
router.get('/cart', requireAuth, cartController.cartPage);
router.get('/checkout', requireAuth, orderController.checkoutPage);
router.get('/order-success/:id', requireAuth, orderController.orderSuccessPage);
router.get('/my-orders', requireAuth, orderController.myOrdersPage);
router.get('/my-orders/:id', requireAuth, orderController.orderDetailsPage);
router.get('/wishlist', requireAuth, productController.wishlistPage);

// User-listed products (protected) - any logged-in user can list/manage their own products
router.get('/sell', requireAuth, productController.sellPage);
router.get('/my-products', requireAuth, productController.myProductsPage);

// Profile (protected)
router.get('/profile', requireAuth, userController.profilePage);
router.get('/addresses', requireAuth, userController.addressesPage);

module.exports = router;
