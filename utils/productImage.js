function makeProductImage(emoji, bgColor, accentColor) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'>
    <rect width='400' height='400' fill='${bgColor}'/>
    <circle cx='200' cy='175' r='120' fill='${accentColor}' opacity='0.18'/>
    <text x='200' y='215' font-size='150' text-anchor='middle' dominant-baseline='middle'>${emoji}</text>
  </svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg.replace(/\s+/g, ' '));
}

// Theme colors per category slug: [background, accent]
const CATEGORY_THEME = {
  'fruits-vegetables': ['#e7f9ec', '#0c831f'],
  'dairy-bread': ['#fff7e6', '#d68910'],
  'atta-rice-dal': ['#f5f0e6', '#8b5e34'],
  snacks: ['#fff0e6', '#e07b39'],
  beverages: ['#e6f4fb', '#1a73a8'],
  'personal-care': ['#f3e6f9', '#7b3fa0']
};

// Fallback emoji per category, used when a product name isn't in EMOJI_MAP below
const CATEGORY_FALLBACK_EMOJI = {
  'fruits-vegetables': '🥦',
  'dairy-bread': '🥛',
  'atta-rice-dal': '🌾',
  snacks: '🍪',
  beverages: '🥤',
  'personal-care': '🧴'
};

// Specific emoji per product name for visual variety
// Specific emoji per product name
const EMOJI_MAP = {
  // Fruits & Vegetables
  'Fresh Bananas': '🍌',
  'Red Onions': '🧅',
  'Ripe Tomatoes': '🍅',
  'Potatoes': '🥔',
  'Green Apples': '🍏',
  'Alphonso Mangoes': '🥭',
  'Fresh Spinach': '🥬',
  'Carrots': '🥕',
  'Cauliflower': '🥦',
  'Cucumber': '🥒',
  'Green Capsicum': '🫑',
  'Fresh Ginger': '🫚',
  'Garlic': '🧄',
  'Papaya': '🍈',
  'Pomegranate': '🔴',
  'Seedless Grapes': '🍇',
  'Watermelon': '🍉',
  'Lemons': '🍋',
  'Green Peas': '🫛',
  'Broccoli': '🥦',

  // Dairy & Bakery
  'Toned Milk': '🥛',
  'Full Cream Milk': '🥛',
  'Brown Bread': '🍞',
  'White Bread': '🍞',
  'Paneer': '🧀',
  'Curd': '🥣',
  'Butter': '🧈',
  'Cheese Slices': '🧀',
  'Greek Yogurt': '🥣',
  'Ghee': '🫙',
  'Fresh Cream': '🥛',
  'Multigrain Bread': '🍞',
  'Buttermilk': '🥛',
  'Whipped Cream': '🍦',
  'Burger Buns': '🍔',
  'Milk Powder': '🥛',
  'Condensed Milk': '🥫',
  'Mozzarella Cheese': '🧀',
  'Cream Cheese': '🧀',
  'Pav Bread': '🍞',

  // Atta, Rice & Pulses
  'Whole Wheat Atta': '🌾',
  'Toor Dal': '🫘',
  'Basmati Rice': '🍚',
  'Moong Dal': '🫘',
  'Chana Dal': '🫘',
  'Sona Masoori Rice': '🍚',
  'Urad Dal': '🫘',
  'Masoor Dal': '🫘',
  'Besan (Gram Flour)': '🌾',
  'Rava (Semolina)': '🌾',
  'Poha (Flattened Rice)': '🍚',
  'Multigrain Atta': '🌾',
  'Brown Rice': '🍚',
  'Rajma (Kidney Beans)': '🫘',
  'Kabuli Chana': '🫘',
  'Soya Chunks': '🫘',
  'Oats': '🥣',
  'Quinoa': '🌾',
  'Vermicelli': '🍜',
  'Idli Rava': '🍚',

  // Snacks
  'Potato Chips': '🍟',
  'Masala Namkeen': '🥨',
  'Chocolate Cookies': '🍪',
  'Salted Peanuts': '🥜',
  'Banana Chips': '🍌',
  'Roasted Makhana': '🌰',
  'Cream Biscuits': '🍪',
  'Popcorn': '🍿',
  'Bhujia': '🥨',
  'Chocolate Bar': '🍫',
  'Granola Bar': '🍫',
  'Nachos': '🌮',
  'Roasted Almonds': '🌰',
  'Trail Mix': '🥜',
  'Cheese Balls': '🧀',
  'Rusk': '🍞',
  'Digestive Biscuits': '🍪',
  'Kaju (Cashew Nuts)': '🥜',
  'Mixed Dry Fruits': '🌰',
  'Energy Bar': '🍫',

  // Drinks
  'Orange Juice': '🍊',
  'Green Tea': '🍵',
  'Instant Coffee': '☕',
  'Cola Soft Drink': '🥤',
  'Mango Juice': '🥭',
  'Mineral Water': '💧',
  'Masala Tea': '🍵',
  'Energy Drink': '⚡',
  'Coconut Water': '🥥',
  'Lemon Iced Tea': '🧊',
  'Soda Water': '🥤',
  'Apple Juice': '🍎',
  'Filter Coffee Powder': '☕',
  'Protein Shake': '🥤',
  'Buttermilk Drink': '🥛',
  'Herbal Tea': '🍵',
  'Tender Coconut Water': '🥥',
  'Grape Juice': '🍇',
  'Hot Chocolate Mix': '☕',
  'Sports Drink': '🥤',

  // Personal Care
  'Herbal Shampoo': '🧴',
  'Aloe Vera Gel': '🌿',
  'Toothpaste': '🪥',
  'Bathing Soap': '🧼',
  'Face Wash': '🧴',
  'Hand Sanitizer': '🧴',
  'Body Lotion': '🧴',
  'Deodorant Spray': '🌸',
  'Shaving Cream': '🪒',
  'Hair Oil': '🧴',
  'Sunscreen Lotion': '☀️',
  'Toothbrush Pack': '🪥',
  'Face Cream': '🧴',
  'Body Wash': '🧼',
  'Talcum Powder': '🧴',
  'Lip Balm': '💄',
  'Conditioner': '🧴',
  'Cotton Pads': '⚪',
  'Razor Pack': '🪒',
  'Mouthwash': '🫧'
};

function getProductImage(name, categorySlug) {
  const emoji = EMOJI_MAP[name] || CATEGORY_FALLBACK_EMOJI[categorySlug] || '🛒';
  const theme = CATEGORY_THEME[categorySlug] || ['#f5f5f5', '#888888'];

  return makeProductImage(emoji, theme[0], theme[1]);
}


module.exports = { getProductImage, makeProductImage, CATEGORY_THEME, CATEGORY_FALLBACK_EMOJI };
