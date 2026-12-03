require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');

const connectDB = require('./config/db');
const { attachUser } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const pageRoutes = require('./routes/pageRoutes');
const apiRoutes = require('./routes/apiRoutes');
const adminRoutes = require('./routes/adminRoutes');

connectDB();

const app = express();

// ---------- Security & core middleware ----------
app.use(helmet({
  contentSecurityPolicy: false // disabled for simplicity with CDN assets; tighten in production
}));
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(methodOverride('_method'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 }
}));
app.use(flash());

// ---------- View engine ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---------- Static assets ----------
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Attach logged-in user to every request ----------
app.use(attachUser);

// ---------- Global template locals ----------
app.use((req, res, next) => {
  res.locals.appName = process.env.APP_NAME || 'GreenCart';
  res.locals.currentPath = req.path;
  res.locals.successMsg = req.flash('success');
  res.locals.errorMsg = req.flash('error');
  next();
});

// ---------- Routes ----------
app.use('/admin', adminRoutes);
app.use('/api', apiRoutes);
app.use('/', pageRoutes);

// ---------- 404 ----------
app.use((req, res) => {
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'Route not found' });
  }
  res.status(404).render('errors/404', { title: 'Page Not Found' });
});

// ---------- Global error handler ----------
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`GreenCart server running on http://localhost:${PORT}`);
});

