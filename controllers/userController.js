const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.profilePage = catchAsync(async (req, res) => {
  res.render('user/profile', { title: 'My Profile' });
});

exports.addressesPage = catchAsync(async (req, res) => {
  res.render('user/addresses', { title: 'My Addresses' });
});

// PATCH /api/users/me
exports.updateProfile = catchAsync(async (req, res) => {
  const { name, phone, dietPreferences } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, dietPreferences },
    { new: true, runValidators: true }
  );
  res.status(200).json({ success: true, user });
});

// POST /api/users/me/addresses
exports.addAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
  user.addresses.push(req.body);
  await user.save({ validateBeforeSave: false });
  res.status(201).json({ success: true, addresses: user.addresses });
});

// PATCH /api/users/me/addresses/:addressId
exports.updateAddress = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) return next(new AppError('Address not found', 404));
  if (req.body.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
  Object.assign(address, req.body);
  await user.save({ validateBeforeSave: false });
  res.status(200).json({ success: true, addresses: user.addresses });
});

// DELETE /api/users/me/addresses/:addressId
exports.deleteAddress = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) return next(new AppError('Address not found', 404));
  address.deleteOne();
  await user.save({ validateBeforeSave: false });
  res.status(200).json({ success: true, addresses: user.addresses });
});
