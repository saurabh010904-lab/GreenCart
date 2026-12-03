const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Reads JWT from cookie or Authorization header, attaches req.user
exports.attachUser = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      req.user = null;
      res.locals.user = null;
      return next();
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.isBlocked) {
      req.user = null;
      res.locals.user = null;
      return next();
    }
    req.user = user;
    res.locals.user = user;
    next();
  } catch (err) {
    req.user = null;
    res.locals.user = null;
    next();
  }
};

// Blocks unauthenticated requests. For pages, redirects to login. For APIs, sends 401 JSON.
exports.requireAuth = (req, res, next) => {
  if (!req.user) {
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(401).json({ success: false, message: 'Please log in to continue' });
    }
    return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
  }
  next();
};

exports.requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    return res.status(403).render('errors/403', { title: 'Access Denied' });
  }
  next();
};

// True if the logged-in user is either an admin, or the owner of a resource
// that has a `createdBy` field.
exports.isOwnerOrAdmin = (user, ownerId) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (!ownerId) return false;
  return ownerId.toString() === user._id.toString();
};

exports.signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

exports.sendTokenCookie = (res, token) => {
  const days = parseInt(process.env.COOKIE_EXPIRES_DAYS || '7', 10);
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: days * 24 * 60 * 60 * 1000
  });
};