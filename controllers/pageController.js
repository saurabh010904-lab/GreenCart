const Product = require('../models/Product');
const Category = require('../models/Category');
const Banner = require('../models/Banner');
const catchAsync = require('../utils/catchAsync');

exports.home = catchAsync(async (req, res) => {
  const [banners, categories, featured] = await Promise.all([
    Banner.find({ isActive: true }).sort('displayOrder'),
    Category.find({ isActive: true, parent: null }).sort('displayOrder').limit(12),
    Product.find({ isActive: true, isFeatured: true }).limit(12)
  ]);
  res.render('home', { title: 'GreenCart - Groceries in Minutes', banners, categories, featured });
});

exports.contactPage = (req, res) => res.render('static/contact', { title: 'Contact Us' });
exports.aboutPage = (req, res) => res.render('static/about', { title: 'About Us' });
exports.faqPage = (req, res) => res.render('static/faq', { title: 'FAQ' });
exports.privacyPage = (req, res) => res.render('static/privacy', { title: 'Privacy Policy' });
exports.termsPage = (req, res) => res.render('static/terms', { title: 'Terms & Conditions' });

exports.aiToolsPage = (req, res) => res.render('static/ai-tools', { title: 'AI Kitchen Tools' });
