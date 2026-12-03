const crypto = require('crypto');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { signToken, sendTokenCookie } = require('../middleware/auth');
const { sendEmail, otpEmailTemplate, resetEmailTemplate } = require('../utils/email');

exports.registerPage = (req, res) => res.render('auth/signup', { title: 'Sign Up' });
exports.loginPage = (req, res) => res.render('auth/login', { title: 'Login', redirect: req.query.redirect || '/' });
exports.forgotPasswordPage = (req, res) => res.render('auth/forgot-password', { title: 'Forgot Password' });
exports.otpPage = (req, res) => res.render('auth/otp', { title: 'Verify OTP', email: req.query.email || '' });
exports.resetPasswordPage = (req, res) => res.render('auth/reset-password', { title: 'Reset Password', token: req.params.token });

// POST /api/auth/register
exports.register = catchAsync(async (req, res, next) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) return next(new AppError('Name, email and password are required', 400));

  const existing = await User.findOne({ email });
  if (existing) return next(new AppError('An account with this email already exists', 400));

  const user = await User.create({ name, email, phone, password });
  const otp = user.generateOTP();
  await user.save({ validateBeforeSave: false });
  await sendEmail({ to: user.email, subject: 'Verify your GreenCart account', html: otpEmailTemplate(user.name, otp) });

  res.status(201).json({ success: true, message: 'Registered. OTP sent to your email.', email: user.email });
});

// POST /api/auth/verify-otp
exports.verifyOtp = catchAsync(async (req, res, next) => {
  const { email, otp } = req.body;
  const user = await User.findOne({ email });
  if (!user || !user.otp?.code) return next(new AppError('Invalid request', 400));
  if (user.otp.code !== otp) return next(new AppError('Incorrect OTP', 400));
  if (user.otp.expiresAt < Date.now()) return next(new AppError('OTP expired, please request a new one', 400));

  user.isVerified = true;
  user.otp = undefined;
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id);
  sendTokenCookie(res, token);
  res.status(200).json({ success: true, message: 'Account verified', token });
});

// POST /api/auth/resend-otp
exports.resendOtp = catchAsync(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return next(new AppError('No account found with this email', 404));
  const otp = user.generateOTP();
  await user.save({ validateBeforeSave: false });
  await sendEmail({ to: user.email, subject: 'Your new GreenCart OTP', html: otpEmailTemplate(user.name, otp) });
  res.status(200).json({ success: true, message: 'OTP resent' });
});

// POST /api/auth/login
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return next(new AppError('Email and password are required', 400));

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Incorrect email or password', 401));
  }
  if (user.isBlocked) return next(new AppError('Your account has been blocked. Contact support.', 403));

  const token = signToken(user._id);
  sendTokenCookie(res, token);
  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  });
});

// POST /api/auth/logout
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.status(200).json({ success: true, message: 'Logged out' });
};

// POST /api/auth/forgot-password
exports.forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return next(new AppError('No account found with this email', 404));

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  await sendEmail({ to: user.email, subject: 'Reset your GreenCart password', html: resetEmailTemplate(user.name, resetUrl) });

  res.status(200).json({ success: true, message: 'Password reset link sent to your email' });
});

// POST /api/auth/reset-password/:token
exports.resetPassword = catchAsync(async (req, res, next) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });
  if (!user) return next(new AppError('Reset link is invalid or has expired', 400));

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  const token = signToken(user._id);
  sendTokenCookie(res, token);
  res.status(200).json({ success: true, message: 'Password reset successful' });
});
