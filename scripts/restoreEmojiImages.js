require('dotenv').config();

const mongoose = require('mongoose');
require('../models/Category');
const Product = require('../models/Product');
const { getProductImage } = require('../utils/productImage');

async function restoreImages() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI not found in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const products = await Product.find({}).populate('category');

    let updated = 0;
    let failed = 0;

    for (const product of products) {
      try {
        const categorySlug = product.category?.slug || '';
        const svgImage = getProductImage(product.name, categorySlug);

        await Product.updateOne(
          { _id: product._id },
          { $set: { images: [svgImage] } }
        );

        updated++;
        console.log(`Updated: ${product.name}`);
      } catch (error) {
        failed++;
        console.log(`Failed: ${product.name}`);
      }
    }

    console.log('\n========== RESTORE COMPLETE ==========');
    console.log(`Total: ${products.length}`);
    console.log(`Updated: ${updated}`);
    console.log(`Failed: ${failed}`);
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

restoreImages();
