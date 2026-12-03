const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { upload, processCloudinaryUpload } = require('../config/cloudinary');

router.use(requireAuth, requireAdmin);

router.get('/', adminController.dashboardPage);

router.get('/products', adminController.productsPage);
router.post('/products', upload.array('images', 5), processCloudinaryUpload('greencart/products'), adminController.createProduct);
router.patch('/products/:id', upload.array('images', 5), processCloudinaryUpload('greencart/products'), adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

router.get('/categories', adminController.categoriesPage);
router.post('/categories', upload.single('image'), processCloudinaryUpload('greencart/categories'), adminController.createCategory);
router.patch('/categories/:id', upload.single('image'), processCloudinaryUpload('greencart/categories'), adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

router.get('/orders', adminController.ordersPage);
router.patch('/orders/:id/status', adminController.updateOrderStatus);

router.get('/users', adminController.usersPage);
router.patch('/users/:id/toggle-block', adminController.toggleBlockUser);

router.get('/coupons', adminController.couponsPage);
router.post('/coupons', adminController.createCoupon);
router.delete('/coupons/:id', adminController.deleteCoupon);

router.get('/banners', adminController.bannersPage);
router.post('/banners', upload.single('image'), processCloudinaryUpload('greencart/banners'), adminController.createBanner);
router.delete('/banners/:id', adminController.deleteBanner);

module.exports = router;
