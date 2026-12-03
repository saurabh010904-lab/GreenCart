# GreenCart — Original Grocery Delivery Platform

An independent, original-design online grocery delivery platform (inspired by the *category* of
quick-commerce apps, not a copy of any specific brand's assets, logos, or text). Built with
Node.js, Express, MongoDB, EJS, Bootstrap 5, and OpenAI-powered AI features.

## ✅ What's included

- **Auth**: Register, OTP email verification, login/logout, JWT (httpOnly cookie), forgot/reset
  password, protected routes, admin role.
- **Catalog**: Categories, products with variants, stock, ratings/reviews, wishlist, recently
  viewed, related products, live debounced search.
- **Cart & Checkout**: Add/update/remove, save-for-later, coupon codes, GST (5%) and delivery
  charge calculation, Razorpay (with signature verification) + Cash on Delivery.
- **Orders**: Order history, status tracking timeline, cancellation with stock restoration,
  printable invoice view.
- **Admin Dashboard**: Revenue/orders/users/products stats, low-stock alerts, product/category/
  order/user/coupon/banner management (with Cloudinary image uploads).
- **AI Kitchen Tools** (`/ai-tools`), all backed by one swappable `utils/aiClient.js`:
  1. AI Grocery Assistant (floating chat widget, site-wide)
  2. AI Recipe Generator (matches shopping list to real catalog items)
  3. AI Meal Planner
  4. AI Diet Recommendation
  5. AI Budget Planner (only recommends items that exist in your catalog)
  6. AI Smart Cart (complementary items + swaps)
  7. AI Product Recommendation
  8. AI Search (natural-language search → keyword extraction → catalog match)
- **UI**: Original CSS design system — dark mode, glassmorphism, gradient sections, skeleton
  loaders, toasts, sticky navbar, responsive grid (mobile/tablet/desktop).
- **Security**: helmet, cors, mongo-sanitize, rate limiting on auth + AI routes, bcrypt password
  hashing, JWT, input validation in controllers.

## ⚠️ Honest scope note

This is a strong, working **foundation** you can run locally and extend — not a
pre-deployed, pixel-perfect clone of any commercial product. A handful of things are
intentionally left as clearly-marked stubs for you to finish because they need your own
credentials/business decisions:
- Razorpay/Cloudinary/SMTP/OpenAI all require **your own API keys** (see `.env.example`).
- Product variant stock decrement is simplified (decrements base `stock`, not per-variant stock)
  — extend `orderController.js` if you need per-variant inventory.
- No automated test suite or CI is included.
- Styling is deliberately original (different palette, layout details, copy) so it does not
  reproduce anyone else's protected design or content.

## 🚀 Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file and fill in your own keys
cp .env.example .env

# 3. Seed the database (creates an admin user + sample categories/products/coupon)
node scripts/seed.js

# 4. Run in development (auto-restart)
npm run dev
# or production
npm start
```

App runs at `http://localhost:5000`.

**Default admin login** (from `.env` — change these before going live):
- Email: value of `ADMIN_EMAIL` (default `admin@greencart.com`)
- Password: value of `ADMIN_PASSWORD` (default `Admin@12345`)
- Admin dashboard: `http://localhost:5000/admin`

## 🔑 Required environment variables

See `.env.example` for the full list. Minimum to get the store running:
- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET`, `SESSION_SECRET` — any long random strings

To unlock optional features, also add:
- `CLOUDINARY_*` — needed for admin image uploads (products/categories/banners)
- `RAZORPAY_*` — needed for online payment at checkout (COD works without it)
- `SMTP_*` — needed for OTP/reset emails (without it, emails are logged to console instead)
- `OPENAI_API_KEY` — needed for all AI features on `/ai-tools` and the chat widget

## 📁 Project structure (MVC)

```
config/       DB, Cloudinary/Multer config
controllers/  Route logic (auth, product, cart, order, user, admin, ai, page)
middleware/   JWT auth, error handler
models/       Mongoose schemas (User, Product, Category, Cart, Order, Review, Coupon, Banner)
routes/       pageRoutes (SSR pages), apiRoutes (JSON API), adminRoutes
utils/        AppError, catchAsync, email, pricing (GST/delivery/coupon math), aiClient
views/        EJS templates, organized by feature (auth/, products/, cart/, user/, admin/, static/)
public/       CSS, JS, placeholder images
scripts/      seed.js
```

## 🔄 Swapping AI provider

Every AI feature calls a single function: `chatComplete()` in `utils/aiClient.js`. To switch
from OpenAI to Google Gemini, only that one file needs to change — no controller edits needed.

## 🖼️ On assets

All icons are Bootstrap Icons (open source). All images are original SVG placeholders. Replace
`public/images/placeholder.svg` and product images with your own photography/artwork before
launch — do not use any other company's logos, icons, or copyrighted photography.
