// Run with: node scripts/seed.js
// Populates MongoDB with an admin user, categories, ~20 sample products per
// category, and a coupon so you can explore the app immediately after setup.

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { getProductImage, makeProductImage, CATEGORY_THEME } = require('../utils/productImage');

function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@greencart.com';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'GreenCart Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      role: 'admin',
      isVerified: true
    });
    console.log(`Admin created: ${adminEmail}`);
  }

  const categoryData = [
    { name: 'Fruits & Vegetables', slug: 'fruits-vegetables', emoji: '🥦' },
    { name: 'Dairy & Bread', slug: 'dairy-bread', emoji: '🥛' },
    { name: 'Atta, Rice & Dal', slug: 'atta-rice-dal', emoji: '🌾' },
    { name: 'Snacks', slug: 'snacks', emoji: '🍪' },
    { name: 'Beverages', slug: 'beverages', emoji: '🥤' },
    { name: 'Personal Care', slug: 'personal-care', emoji: '🧴' }
  ];
  const categories = {};
  for (const c of categoryData) {
    let cat = await Category.findOne({ slug: c.slug });
    const [bg, accent] = CATEGORY_THEME[c.slug] || ['#f7f9f8', '#0c831f'];
    if (!cat) {
      cat = await Category.create({
        name: c.name,
        slug: c.slug,
        image: makeProductImage(c.emoji, bg, accent)
      });
    } else if (!cat.image) {
      cat.image = makeProductImage(c.emoji, bg, accent);
      await cat.save();
    }
    categories[c.slug] = cat;
  }
  console.log('Categories seeded');

  const productsByCategory = {
    'fruits-vegetables': [
      ['Fresh Bananas', 40, 50, '6 pcs', ['fruit']], ['Red Onions', 35, 40, '1 kg', ['vegetable']],
      ['Ripe Tomatoes', 30, 35, '1 kg', ['vegetable']], ['Potatoes', 28, 32, '1 kg', ['vegetable']],
      ['Green Apples', 120, 140, '1 kg', ['fruit']], ['Alphonso Mangoes', 250, 300, '1 kg', ['fruit', 'seasonal']],
      ['Fresh Spinach', 25, 30, '250 g', ['vegetable', 'leafy-green']], ['Carrots', 32, 38, '500 g', ['vegetable']],
      ['Cauliflower', 35, 40, '1 pc', ['vegetable']], ['Cucumber', 22, 25, '500 g', ['vegetable']],
      ['Green Capsicum', 45, 50, '250 g', ['vegetable']], ['Fresh Ginger', 18, 20, '100 g', ['vegetable', 'spice']],
      ['Garlic', 40, 45, '250 g', ['vegetable', 'spice']], ['Papaya', 45, 55, '1 pc', ['fruit']],
      ['Pomegranate', 140, 160, '1 kg', ['fruit']], ['Seedless Grapes', 90, 100, '500 g', ['fruit']],
      ['Watermelon', 35, 45, '1 pc', ['fruit', 'seasonal']], ['Lemons', 30, 35, '250 g', ['fruit', 'vitamin-c']],
      ['Green Peas', 60, 70, '500 g', ['vegetable']], ['Broccoli', 80, 90, '250 g', ['vegetable', 'healthy']]
    ],
    'dairy-bread': [
      ['Toned Milk', 28, 30, '500 ml', ['dairy']], ['Full Cream Milk', 32, 34, '500 ml', ['dairy']],
      ['Brown Bread', 45, 50, '400 g', ['bakery']], ['White Bread', 40, 45, '400 g', ['bakery']],
      ['Paneer', 90, 100, '200 g', ['dairy', 'high-protein']], ['Curd', 35, 40, '400 g', ['dairy']],
      ['Butter', 55, 60, '100 g', ['dairy']], ['Cheese Slices', 120, 135, '10 pcs', ['dairy']],
      ['Greek Yogurt', 65, 75, '200 g', ['dairy', 'high-protein']], ['Ghee', 320, 350, '500 ml', ['dairy']],
      ['Fresh Cream', 60, 65, '200 ml', ['dairy']], ['Multigrain Bread', 55, 60, '400 g', ['bakery', 'healthy']],
      ['Buttermilk', 20, 22, '200 ml', ['dairy']], ['Whipped Cream', 150, 165, '200 ml', ['dairy']],
      ['Burger Buns', 45, 50, '4 pcs', ['bakery']], ['Milk Powder', 210, 230, '400 g', ['dairy']],
      ['Condensed Milk', 95, 105, '400 g', ['dairy']], ['Mozzarella Cheese', 180, 200, '200 g', ['dairy']],
      ['Cream Cheese', 140, 155, '100 g', ['dairy']], ['Pav Bread', 30, 35, '6 pcs', ['bakery']]
    ],
    'atta-rice-dal': [
      ['Whole Wheat Atta', 210, 240, '5 kg', ['staple', 'high-protein']], ['Toor Dal', 160, 180, '1 kg', ['staple', 'high-protein']],
      ['Basmati Rice', 180, 200, '1 kg', ['staple']], ['Moong Dal', 140, 155, '1 kg', ['staple', 'high-protein']],
      ['Chana Dal', 130, 145, '1 kg', ['staple', 'high-protein']], ['Sona Masoori Rice', 90, 100, '1 kg', ['staple']],
      ['Urad Dal', 150, 165, '1 kg', ['staple']], ['Masoor Dal', 120, 135, '1 kg', ['staple']],
      ['Besan (Gram Flour)', 85, 95, '500 g', ['staple']], ['Rava (Semolina)', 55, 60, '500 g', ['staple']],
      ['Poha (Flattened Rice)', 50, 55, '500 g', ['staple']], ['Multigrain Atta', 250, 270, '5 kg', ['staple', 'healthy']],
      ['Brown Rice', 110, 125, '1 kg', ['staple', 'healthy']], ['Rajma (Kidney Beans)', 145, 160, '1 kg', ['staple']],
      ['Kabuli Chana', 135, 150, '1 kg', ['staple']], ['Soya Chunks', 65, 75, '200 g', ['staple', 'high-protein']],
      ['Oats', 120, 135, '500 g', ['staple', 'healthy']], ['Quinoa', 280, 320, '500 g', ['staple', 'healthy']],
      ['Vermicelli', 45, 50, '400 g', ['staple']], ['Idli Rava', 55, 60, '500 g', ['staple']]
    ],
    snacks: [
      ['Potato Chips', 20, 20, '52 g', ['snack']], ['Masala Namkeen', 55, 60, '200 g', ['snack']],
      ['Chocolate Cookies', 40, 45, '150 g', ['snack']], ['Salted Peanuts', 35, 40, '200 g', ['snack', 'high-protein']],
      ['Banana Chips', 45, 50, '150 g', ['snack']], ['Roasted Makhana', 90, 100, '100 g', ['snack', 'healthy']],
      ['Cream Biscuits', 30, 35, '150 g', ['snack']], ['Popcorn', 50, 55, '100 g', ['snack']],
      ['Bhujia', 45, 50, '200 g', ['snack']], ['Chocolate Bar', 40, 45, '50 g', ['snack']],
      ['Granola Bar', 60, 65, '4 pcs', ['snack', 'healthy']], ['Nachos', 65, 70, '150 g', ['snack']],
      ['Roasted Almonds', 180, 200, '200 g', ['snack', 'healthy']], ['Trail Mix', 150, 165, '200 g', ['snack', 'healthy']],
      ['Cheese Balls', 40, 45, '80 g', ['snack']], ['Rusk', 35, 40, '200 g', ['snack']],
      ['Digestive Biscuits', 40, 45, '200 g', ['snack']], ['Kaju (Cashew Nuts)', 320, 350, '200 g', ['snack', 'healthy']],
      ['Mixed Dry Fruits', 280, 310, '250 g', ['snack', 'healthy']], ['Energy Bar', 40, 45, '1 pc', ['snack', 'healthy']]
    ],
    beverages: [
      ['Orange Juice', 99, 120, '1 L', ['beverage', 'vitamin-c']], ['Green Tea', 180, 200, '25 bags', ['beverage', 'healthy']],
      ['Instant Coffee', 220, 240, '100 g', ['beverage']], ['Cola Soft Drink', 40, 45, '750 ml', ['beverage']],
      ['Mango Juice', 90, 100, '1 L', ['beverage']], ['Mineral Water', 20, 20, '1 L', ['beverage']],
      ['Masala Tea', 140, 155, '250 g', ['beverage']], ['Energy Drink', 110, 120, '250 ml', ['beverage']],
      ['Coconut Water', 45, 50, '400 ml', ['beverage', 'healthy']], ['Lemon Iced Tea', 65, 70, '500 ml', ['beverage']],
      ['Soda Water', 25, 28, '750 ml', ['beverage']], ['Apple Juice', 95, 105, '1 L', ['beverage']],
      ['Filter Coffee Powder', 190, 210, '200 g', ['beverage']], ['Protein Shake', 150, 165, '1 pc', ['beverage', 'high-protein']],
      ['Buttermilk Drink', 25, 28, '250 ml', ['beverage']], ['Herbal Tea', 160, 175, '25 bags', ['beverage', 'healthy']],
      ['Tender Coconut Water', 55, 60, '500 ml', ['beverage', 'healthy']], ['Grape Juice', 100, 110, '1 L', ['beverage']],
      ['Hot Chocolate Mix', 175, 190, '200 g', ['beverage']], ['Sports Drink', 35, 40, '500 ml', ['beverage']]
    ],
    'personal-care': [
      ['Herbal Shampoo', 145, 160, '340 ml', ['personal-care']], ['Aloe Vera Gel', 99, 110, '150 ml', ['personal-care']],
      ['Toothpaste', 55, 60, '150 g', ['personal-care']], ['Bathing Soap', 35, 40, '100 g', ['personal-care']],
      ['Face Wash', 120, 135, '100 ml', ['personal-care']], ['Hand Sanitizer', 60, 65, '200 ml', ['personal-care']],
      ['Body Lotion', 140, 155, '200 ml', ['personal-care']], ['Deodorant Spray', 180, 200, '150 ml', ['personal-care']],
      ['Shaving Cream', 95, 105, '70 g', ['personal-care']], ['Hair Oil', 110, 120, '200 ml', ['personal-care']],
      ['Sunscreen Lotion', 250, 280, '100 ml', ['personal-care']], ['Toothbrush Pack', 45, 50, '3 pcs', ['personal-care']],
      ['Face Cream', 160, 175, '50 g', ['personal-care']], ['Body Wash', 175, 190, '250 ml', ['personal-care']],
      ['Talcum Powder', 90, 100, '200 g', ['personal-care']], ['Lip Balm', 60, 65, '1 pc', ['personal-care']],
      ['Conditioner', 150, 165, '340 ml', ['personal-care']], ['Cotton Pads', 55, 60, '80 pcs', ['personal-care']],
      ['Razor Pack', 120, 135, '3 pcs', ['personal-care']], ['Mouthwash', 130, 145, '250 ml', ['personal-care']]
    ]
  };

  let created = 0;
  let imagesUpdated = 0;
  for (const [catSlug, items] of Object.entries(productsByCategory)) {
    const category = categories[catSlug];
    for (const [name, price, mrp, unit, tags] of items) {
      const slug = slugify(name);
      const image = getProductImage(name, catSlug);
      const existing = await Product.findOne({ slug });
      if (!existing) {
        await Product.create({
          name,
          slug,
          category: category._id,
          price,
          mrp,
          unit,
          stock: Math.floor(Math.random() * 150) + 30,
          isFeatured: Math.random() < 0.15,
          tags,
          images: [image],
          description: `${name} - fresh quality, handpicked and delivered fast.`
        });
        created++;
      } else if (!existing.images?.[0] || existing.images[0].includes('placeholder')) {
        // Re-running the seed on an older DB: fill in the missing/placeholder image
        existing.images = [image];
        await existing.save();
        imagesUpdated++;
      }
    }
  }
  console.log(`Sample products seeded (${created} new, ${imagesUpdated} existing products got images filled in)`);

  const couponExists = await Coupon.findOne({ code: 'WELCOME50' });
  if (!couponExists) {
    await Coupon.create({
      code: 'WELCOME50',
      discountType: 'flat',
      discountValue: 50,
      minOrderValue: 199,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      usageLimit: 500
    });
    console.log('Welcome coupon seeded: WELCOME50');
  }

  console.log('Seeding complete!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
