<div align="center">

<img src="assets/greencart-banner.svg" alt="GreenCart — Fresh groceries, delivered fast" width="100%" />

# 🥬 GreenCart

### Fresh groceries. Smart shopping. Delivered to your doorstep.

An original grocery delivery platform built with Node.js, Express, MongoDB, EJS and Bootstrap, with optional AI-powered shopping tools.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20GreenCart-16a34a?style=for-the-badge&logo=render&logoColor=white)](https://greencart-6l0d.onrender.com)
[![GitHub](https://img.shields.io/badge/GitHub-Source%20Code-181717?style=for-the-badge&logo=github)](https://github.com/saurabh010904-lab/GreenCart)

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![EJS](https://img.shields.io/badge/EJS-Templates-B4CA65)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)
![Render](https://img.shields.io/badge/Deployed%20on-Render-46E3B7?logo=render&logoColor=black)

</div>

---

## 📚 Table of Contents

- [About](#-about)
- [Live Demo](#-live-demo)
- [Features](#-features)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Run in VS Code](#-run-in-vs-code)
- [Environment Variables](#-environment-variables)
- [Database Setup](#-database-setup)
- [Available Commands](#-available-commands)
- [Deploy on Render](#-deploy-on-render)
- [Security Notes](#-security-notes)
- [Known Scope and Improvements](#-known-scope-and-improvements)
- [Author](#-author)

## 🥬 About

**GreenCart** is a full-stack online grocery delivery application. It provides a shopping experience where customers can explore grocery categories, search products, manage a cart, apply coupons, check out, and follow their orders. An admin dashboard supports store and order management.

The project uses server-rendered EJS pages with a responsive, original CSS design system. It is intended as a learning and portfolio project that can be extended with real service credentials and additional features.

## 🌐 Live Demo

| Resource | Link |
|---|---|
| Live website | [https://greencart-6l0d.onrender.com](https://greencart-6l0d.onrender.com) |
| GitHub repository | [saurabh010904-lab/GreenCart](https://github.com/saurabh010904-lab/GreenCart) |
| Admin dashboard | `/admin` on the live website (admin login required) |

> **Render free instance:** after inactivity, the first request can take around 50 seconds while the service wakes up.

## ✨ Features

### 👤 Authentication and Accounts
- User registration, login and logout
- OTP email verification and password reset (requires SMTP configuration)
- JWT authentication with HTTP-only cookies
- Protected routes and admin role access

### 🛍️ Product Discovery
- Product categories and product variants
- Stock information, ratings and reviews
- Wishlist and recently viewed products
- Related product suggestions
- Debounced product search

### 🛒 Cart and Checkout
- Add, update and remove cart items
- Save for later
- Coupon codes
- GST and delivery-charge calculation
- Cash on Delivery
- Razorpay checkout with payment signature verification (requires Razorpay credentials)

### 📦 Orders
- Order history and order-status timeline
- Cancellation of eligible orders with stock restoration
- Printable invoice view

### 🧑‍💼 Admin Dashboard
- Revenue, order, user and product overview
- Low-stock alerts
- Product, category, order, user, coupon and banner management
- Cloudinary image uploads (requires Cloudinary credentials)

### 🤖 AI Kitchen Tools
Available at `/ai-tools` when a valid OpenAI API key is configured:
1. AI Grocery Assistant
2. AI Recipe Generator
3. AI Meal Planner
4. AI Diet Recommendation
5. AI Budget Planner
6. AI Smart Cart
7. AI Product Recommendation
8. AI Search

### 🎨 Interface and Security
- Responsive desktop, tablet and mobile layouts
- Original styling, dark mode and glassmorphism-inspired elements
- Skeleton loaders, toast notifications and sticky navigation
- Helmet, CORS, Mongo sanitization and rate limiting on authentication and AI routes
- Password hashing, JWT and controller-level input validation

## 🧩 Architecture

<img src="assets/greencart-architecture.svg" alt="GreenCart high-level application architecture" width="100%" />

**Request flow:** Browser (EJS, HTML, CSS and JavaScript) → Express routes/controllers → Mongoose models → MongoDB Atlas. Optional integrations connect to Cloudinary, SMTP, OpenAI and Razorpay when configured.

## 🧰 Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Runtime | Node.js | JavaScript runtime |
| Backend | Express.js | Server and routes |
| Database | MongoDB Atlas | Persistent application data |
| ODM | Mongoose | MongoDB schemas and queries |
| Views | EJS | Server-rendered pages |
| Frontend | HTML, CSS, JavaScript, Bootstrap 5 | Responsive UI |
| Authentication | bcrypt, JWT, HTTP-only cookies | Account security |
| Uploads | Multer, Cloudinary | Image upload workflow |
| Email | Nodemailer / SMTP | OTP and password-reset emails |
| AI | OpenAI API | AI shopping and meal tools |
| Payments | Razorpay | Optional online payment |
| Deployment | Render | Hosted web service |

## 📁 Project Structure

```text
GreenCart/
├── config/          # Database and Cloudinary configuration
├── controllers/     # Application and business logic
├── middleware/     # Authentication and error handling
├── models/          # Mongoose schemas and models
├── public/          # CSS, JavaScript and static assets
├── routes/          # Page, API and admin routes
├── scripts/         # Database seed and utility scripts
├── utils/           # Helpers, pricing, email and AI client
├── views/           # EJS templates
├── .env.example     # Example environment configuration
├── .gitignore
├── package.json
├── package-lock.json
├── server.js        # Application entry point
└── README.md
```

## 💻 Run in VS Code

### 1. Install prerequisites

Install [Node.js](https://nodejs.org/) (LTS recommended), [Visual Studio Code](https://code.visualstudio.com/), [Git](https://git-scm.com/) and create a [MongoDB Atlas](https://www.mongodb.com/atlas) account (or use a local MongoDB server).

Check installations in a terminal:

```bash
node -v
npm -v
git --version
```

### 2. Clone the repository

Open Terminal (macOS/Linux) or the VS Code terminal and run:

```bash
git clone https://github.com/saurabh010904-lab/GreenCart.git
cd GreenCart
```

### 3. Open the folder in VS Code

```bash
code .
```

If `code .` is not recognised, open VS Code → **File → Open Folder** → select the `GreenCart` folder.

### 4. Install dependencies

Open the integrated terminal in VS Code (**Terminal → New Terminal**) and run:

```bash
npm install
```

### 5. Create your local `.env`

The repository includes an `.env.example` template. Copy it to create your private local environment file:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Open `.env` and fill in your own MongoDB URI and long, unique secret values. Add optional provider credentials only if you want to enable those integrations. **Never commit `.env` to GitHub.**

### 6. Seed the database

After setting the database URI and admin credentials, run the project's seed script:

```bash
node scripts/seed.js
```

This creates the initial admin account and sample categories, products and coupon data. Review the script before running it, and do not run it against a production database unless you understand its effects.

### 7. Start GreenCart

Development mode (automatically restarts when files change):

```bash
npm run dev
```

Or start normally:

```bash
npm start
```

Open the app in your browser:

```text
http://localhost:5000
```

Stop the server with `Ctrl + C` in the terminal.

### 🔐 Admin Login

The local admin credentials are read from your `.env` file:

- **Admin URL:** `http://localhost:5000/admin`
- **Email:** value of `ADMIN_EMAIL` (template default: `admin@greencart.com`)
- **Password:** value of `ADMIN_PASSWORD` (template default: `Admin@12345`)

Change the default password before using the application beyond local testing. Do not publish admin credentials.

## 🔑 Environment Variables

Use `.env.example` as the source of truth for the full list. At minimum, set the following in your local `.env`:

```env
PORT=5000
NODE_ENV=development
APP_NAME=GreenCart

MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/greencart
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
SESSION_SECRET=replace_with_another_long_random_secret
COOKIE_EXPIRES_DAYS=7

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_strong_password
CLIENT_URL=http://localhost:5000
```

Optional integrations (only add real credentials for services you use):

```env
# Cloudinary image uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Email / OTP / password reset
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=

# AI tools
OPENAI_API_KEY=
AI_MODEL=gpt-4o-mini

# Online payments
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

| Variable | Purpose | Required |
|---|---|---|
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Signs authentication tokens | Yes |
| `SESSION_SECRET` | Express session signing secret | Yes |
| `PORT` | Local server port; Render provides its own port | Local |
| `NODE_ENV` | Runtime environment | Recommended |
| `APP_NAME` | Application name | Optional |
| `CLIENT_URL` | Allowed client origin for CORS, when applicable | Depends on setup |
| `CLOUDINARY_*` | Product/category/banner image uploads | Optional |
| `SMTP_*` | OTP and password-reset email | Optional |
| `OPENAI_API_KEY` | AI tools and assistant | Optional |
| `RAZORPAY_*` | Online payment integration | Optional |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Initial admin credentials | Setup-dependent |

> Do not paste real API keys, passwords, database URIs or secret values into README files, screenshots, public issues or Git commits. Configure production secrets in Render's Environment settings.

## 🗄️ Database Setup

1. Create a project and cluster in MongoDB Atlas.
2. Create a database user with a strong password.
3. Configure Atlas Network Access to allow connections from your development environment and deployment service.
4. Copy the MongoDB connection string and use the `greencart` database name.
5. Put the URI in local `.env` as `MONGO_URI` and add the corresponding production URI to Render.

Use the narrowest practical network access rules. If a database password contains special characters, URL-encode it in the connection URI.

## 📜 Available Commands

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server with Nodemon |
| `npm start` | Start the app with Node.js |
| `node scripts/seed.js` | Seed initial admin and sample store data |
| `node -v` | Check Node.js version |
| `npm -v` | Check npm version |

## 🚀 Deploy on Render

GreenCart is deployed as a Node.js Web Service on Render.

| Render setting | Value |
|---|---|
| Repository | `saurabh010904-lab/GreenCart` |
| Branch | `main` |
| Runtime | Node |
| Root Directory | Leave blank |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance | Free (current deployment) |

### Deployment steps

1. Push the latest code to GitHub.
2. Open the [Render Dashboard](https://dashboard.render.com/).
3. Select the GreenCart Web Service.
4. Add production values in **Environment** (`MONGO_URI`, `JWT_SECRET`, `SESSION_SECRET` and any optional provider keys).
5. Set `NODE_ENV=production` and set `CLIENT_URL` to the deployed site origin if required by the CORS configuration.
6. Choose **Manual Deploy → Deploy latest commit**, or let auto-deploy run after a Git push.

**Live website:** [https://greencart-6l0d.onrender.com](https://greencart-6l0d.onrender.com)

Do not hard-code a `PORT` value for Render; the platform supplies the port at runtime.

## 🔒 Security Notes

- Keep `.env` out of version control; `.gitignore` should exclude it.
- Use unique, high-entropy values for `JWT_SECRET` and `SESSION_SECRET`.
- Replace default admin credentials before deployment.
- Rotate any credential that has been exposed or committed accidentally.
- Keep MongoDB Network Access restricted to the extent practical.
- Use HTTPS in production and configure payment/email providers with their official credentials.
- Never commit real payment keys, SMTP passwords, OpenAI keys or Cloudinary secrets.

## 🧪 Known Scope and Improvements

- Razorpay, Cloudinary, SMTP and OpenAI integrations need your own credentials.
- Without SMTP credentials, verification/reset email messages are logged to the server console rather than delivered.
- Product-variant inventory currently decrements base product stock rather than maintaining independent stock per variant; extend the order controller if per-variant inventory is required.
- Automated tests and CI are not included yet.
- The visual design and assets are original and should not reuse another company's protected logos, copy or photography.

Possible next improvements: automated tests, per-variant inventory, delivery-slot selection, richer notifications and performance monitoring.

## 👨‍💻 Author

**Saurabh Raj**

- GitHub: [@saurabh010904-lab](https://github.com/saurabh010904-lab)
- LinkedIn: [Saurabh Prajapat](https://www.linkedin.com/in/saurabh-prajapat/)
- Portfolio: [saurabh-raj-portfolio.onrender.com](https://saurabh-raj-portfolio.onrender.com)

---

<div align="center">

**Made with 💚 for smarter grocery shopping.**

If you like this project, consider giving the repository a ⭐ on GitHub.

</div>
