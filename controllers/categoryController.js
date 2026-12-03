const Category = require('../models/Category');
const Product = require('../models/Product');
const catchAsync = require('../utils/catchAsync');

exports.categoriesPage = catchAsync(async (req, res) => {
  const categories = await Category.find({ isActive: true, parent: null }).sort('displayOrder');
  res.render('products/categories', { title: 'All Categories', categories });
});

exports.getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort('displayOrder');
  res.status(200).json({ success: true, categories });
});

exports.categoryProductsPage = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) return res.status(404).render('errors/404', { title: 'Not Found' });

  const subCategories = await Category.find({ parent: category._id, isActive: true });
  const products = await Product.find({ category: category._id, isActive: true }).limit(40);

  res.render('products/listing', {
    title: category.name,
    activeCategory: category,
    categories: subCategories,
    products,
    query: req.query
  });
});
