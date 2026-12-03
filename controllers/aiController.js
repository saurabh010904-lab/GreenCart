const Product = require('../models/Product');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { chatComplete } = require('../utils/aiClient');

// Helper: give the model a compact slice of the real catalog so it recommends
// things that actually exist in the store, instead of hallucinating products.
async function getCatalogSample(limit = 60, filter = {}) {
  const products = await Product.find({ isActive: true, ...filter })
    .select('name price unit category tags nutrition')
    .limit(limit);
  return products.map((p) => ({
    name: p.name, price: p.price, unit: p.unit, tags: p.tags, nutrition: p.nutrition
  }));
}

// 1) AI Grocery Assistant - free-form Q&A about groceries, substitutions, usage tips
exports.groceryAssistant = catchAsync(async (req, res, next) => {
  const { message } = req.body;
  if (!message) return next(new AppError('Message is required', 400));

  const reply = await chatComplete({
    system: `You are the GreenCart Grocery Assistant, a friendly and concise helper for an online
grocery app. Help with product questions, substitutions, storage tips, and quick advice.
Keep answers under 120 words unless asked for detail. Never invent prices - if asked about
price/availability, say you can't check live stock and suggest using the search bar.`,
    prompt: message
  });

  res.status(200).json({ success: true, reply });
});

// 2) AI Recipe Generator - generates a recipe from ingredients/mood, mapped to catalog items
exports.recipeGenerator = catchAsync(async (req, res, next) => {
  const { ingredients, cuisine, servings = 2 } = req.body;
  if (!ingredients) return next(new AppError('Please provide at least one ingredient or craving', 400));

  const result = await chatComplete({
    system: `You are a recipe-generating assistant for a grocery app. Return ONLY valid JSON with this shape:
{"title": string, "description": string, "servings": number, "prepTimeMinutes": number,
 "ingredients": [{"name": string, "quantity": string}], "steps": [string], "shoppingList": [string]}`,
    prompt: `Create a ${cuisine || 'any'} recipe for ${servings} servings using or inspired by: ${ingredients}.
The shoppingList should list grocery items a user would need to buy, in simple names (e.g. "onion", "paneer").`,
    jsonMode: true
  });

  // Try to match shopping list items to real catalog products
  let matched = [];
  if (Array.isArray(result.shoppingList)) {
    for (const term of result.shoppingList.slice(0, 15)) {
      const p = await Product.findOne({ isActive: true, name: { $regex: term, $options: 'i' } })
        .select('name slug images price unit');
      if (p) matched.push(p);
    }
  }

  res.status(200).json({ success: true, recipe: result, matchedProducts: matched });
});

// 3) AI Meal Planner - weekly plan based on preferences
exports.mealPlanner = catchAsync(async (req, res, next) => {
  const { days = 7, dietType, goal, mealsPerDay = 3 } = req.body;

  const plan = await chatComplete({
    system: `You are a meal-planning assistant for a grocery app. Return ONLY valid JSON:
{"days": [{"day": "Day 1", "meals": [{"type": "Breakfast", "name": string, "calories": number}]}],
 "groceryList": [string]}`,
    prompt: `Create a ${days}-day meal plan, ${mealsPerDay} meals/day, diet type: ${dietType || 'balanced'},
goal: ${goal || 'general health'}. Use simple, commonly available Indian/international grocery ingredients.`,
    jsonMode: true
  });

  res.status(200).json({ success: true, plan });
});

// 4) AI Diet Recommendation - personalized suggestions using stored preferences
exports.dietRecommendation = catchAsync(async (req, res, next) => {
  const { age, weightKg, heightCm, goal, dietType, allergies } = req.body;

  const recommendation = await chatComplete({
    system: `You are a nutrition assistant for a grocery app (not a doctor - always add a brief
disclaimer to consult a professional for medical conditions). Return ONLY valid JSON:
{"summary": string, "dailyCalorieTarget": number, "macros": {"protein": string, "carbs": string, "fat": string},
 "recommendedFoods": [string], "foodsToAvoid": [string], "disclaimer": string}`,
    prompt: `Age: ${age || 'unknown'}, Weight: ${weightKg || 'unknown'}kg, Height: ${heightCm || 'unknown'}cm,
Goal: ${goal || 'general health'}, Diet type: ${dietType || 'no preference'}, Allergies: ${allergies || 'none'}.`,
    jsonMode: true
  });

  res.status(200).json({ success: true, recommendation });
});

// 5) AI Budget Planner - suggests a grocery basket within a budget
exports.budgetPlanner = catchAsync(async (req, res, next) => {
  const { budget, familySize = 2, days = 7 } = req.body;
  if (!budget) return next(new AppError('Budget amount is required', 400));

  const catalog = await getCatalogSample(80);

  const plan = await chatComplete({
    system: `You are a grocery budget planner. You will be given a JSON catalog sample of real products
with real prices. Build a shopping basket ONLY using items from the given catalog that fits within budget.
Return ONLY valid JSON: {"totalEstimated": number, "items": [{"name": string, "price": number, "quantity": number}],
 "tips": [string]}`,
    prompt: `Budget: Rs.${budget}. Family size: ${familySize}. Plan for ${days} days.
Catalog: ${JSON.stringify(catalog)}`,
    jsonMode: true
  });

  res.status(200).json({ success: true, plan });
});

// 6) AI Smart Cart - reviews current cart and suggests useful additions/swaps
exports.smartCart = catchAsync(async (req, res, next) => {
  const { cartItems } = req.body; // [{name, quantity}]
  if (!cartItems?.length) return next(new AppError('Cart items are required', 400));

  const catalog = await getCatalogSample(60);

  const suggestions = await chatComplete({
    system: `You are a smart-cart assistant for a grocery app. Given the user's current cart and a sample
catalog, suggest complementary items they likely forgot (e.g. bread -> butter) and cheaper/healthier swaps.
Only suggest items present in the catalog sample. Return ONLY valid JSON:
{"complementary": [string], "swaps": [{"from": string, "to": string, "reason": string}], "note": string}`,
    prompt: `Cart: ${JSON.stringify(cartItems)}. Catalog sample: ${JSON.stringify(catalog)}`,
    jsonMode: true
  });

  res.status(200).json({ success: true, suggestions });
});

// 7) AI Product Recommendation - "you may also like" powered by recent views / wishlist
exports.productRecommendation = catchAsync(async (req, res, next) => {
  const { recentlyViewedNames = [], wishlistNames = [] } = req.body;
  const catalog = await getCatalogSample(80);

  const recs = await chatComplete({
    system: `You are a product recommendation engine for a grocery app. Only recommend items that
appear in the provided catalog sample. Return ONLY valid JSON: {"recommendations": [string], "reason": string}`,
    prompt: `Recently viewed: ${JSON.stringify(recentlyViewedNames)}. Wishlist: ${JSON.stringify(wishlistNames)}.
Catalog sample: ${JSON.stringify(catalog)}`,
    jsonMode: true
  });

  let matched = [];
  if (Array.isArray(recs.recommendations)) {
    for (const name of recs.recommendations.slice(0, 10)) {
      const p = await Product.findOne({ isActive: true, name: { $regex: name, $options: 'i' } })
        .select('name slug images price unit ratingsAverage');
      if (p) matched.push(p);
    }
  }

  res.status(200).json({ success: true, reason: recs.reason, products: matched });
});

// 8) AI Search - natural language search ("something for a quick high protein breakfast")
exports.aiSearch = catchAsync(async (req, res, next) => {
  const { query } = req.body;
  if (!query) return next(new AppError('Search query is required', 400));

  const catalog = await getCatalogSample(120);

  const parsed = await chatComplete({
    system: `You convert natural-language grocery search queries into a short list of concrete product
search keywords that would match a real catalog. Return ONLY valid JSON: {"keywords": [string]}`,
    prompt: `Query: "${query}". Catalog sample for context: ${JSON.stringify(catalog)}`,
    jsonMode: true
  });

  const keywords = Array.isArray(parsed.keywords) ? parsed.keywords : [query];
  const orConditions = keywords.map((k) => ({ name: { $regex: k, $options: 'i' } }));

  const products = await Product.find({ isActive: true, $or: orConditions })
    .select('name slug images price mrp unit ratingsAverage')
    .limit(24);

  res.status(200).json({ success: true, keywords, products });
});
