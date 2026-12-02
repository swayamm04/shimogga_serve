const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Business = require('../models/Business');
const Category = require('../models/Category');
const { syncBusinessAndOwnerState } = require('../utils/subscriptionSync');
const { recordAuditLog } = require('../utils/auditLogger');

// Generate JWT token
const sendTokenResponse = (user, business = null, statusCode, res) => {
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'metalindustry_secret_key_123',
    { expiresIn: '30d' }
  );

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
    },
    business: business || null,
  });
};

// Helper: Calculate subscription dates and amounts
const getSubscriptionDetails = (duration) => {
  const now = new Date();
  let expiryDate = new Date();
  let amount = 999;

  switch (duration) {
    case '1 month':
      expiryDate.setMonth(now.getMonth() + 1);
      amount = 999;
      break;
    case '6 months':
      expiryDate.setMonth(now.getMonth() + 6);
      amount = 4999;
      break;
    case '1 year':
    default:
      expiryDate.setFullYear(now.getFullYear() + 1);
      amount = 8999;
      break;
  }

  return { planDuration: duration || '1 year', amount, registeredDate: now, startDate: now, expiryDate };
};

// Generate URL slug from business name
const createSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// @desc    Register a User or Business Owner (Disabled - Provisioned by Super Admin only)
// @route   POST /api/auth/register
// @access  Private / Closed
exports.register = async (req, res) => {
  return res.status(403).json({
    success: false,
    message:
      'Public registration is disabled. Accounts and login credentials are created and assigned exclusively by the Super Admin.',
  });
};

// @desc    Login User
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Find user by email and select password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    let business = null;
    if (user.role === 'business') {
      business = await Business.findOne({ owner: user._id }).populate('category', 'name slug icon emoji');
      if (business) {
        const { status } = await syncBusinessAndOwnerState(business, User);
        const refreshed = await User.findById(user._id).select('isActive');
        if (status === 'expired' || business.status !== 'approved' || refreshed?.isActive === false) {
          return res.status(403).json({
            success: false,
            message:
              'Your business subscription has expired and your login credentials are temporarily inactive. Please contact the Super Admin to renew your subscription and reactivate your account.',
          });
        }
      }
    }

    if (user.role !== 'admin' && user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Your account credentials are temporarily inactive. Please contact the Super Admin.',
      });
    }

    if (user.role === 'admin') {
      await recordAuditLog({
        req,
        user,
        action: 'ADMIN LOGIN',
        summary: `Super Admin signed in to the Admin Portal (${user.email})`,
        targetType: 'Auth',
        targetName: 'Admin Portal',
      });
    } else if (user.role === 'business') {
      await recordAuditLog({
        req,
        user,
        action: 'BUSINESS LOGIN',
        summary: `Business account signed in${business?.name ? ` for "${business.name}"` : ''} (${user.email})`,
        targetType: 'Auth',
        targetName: business?.name || user.email,
      });
    }

    sendTokenResponse(user, business, 200, res);
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Get Current Logged in User Profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    let user = await User.findById(req.user.id);
    let business = null;
    if (user.role === 'business') {
      business = await Business.findOne({ owner: user._id }).populate('category', 'name slug icon emoji');
      if (business) {
        const { status } = await syncBusinessAndOwnerState(business, User);
        user = await User.findById(req.user.id);
        if (status === 'expired' || business.status !== 'approved' || user?.isActive === false) {
          return res.status(401).json({
            success: false,
            message:
              'Your business subscription has expired and your credentials are temporarily inactive.',
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      user,
      business,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching profile' });
  }
};

// @desc    Update Profile Details
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (avatar) user.avatar = avatar;

    await user.save();

    res.status(200).json({
      success: true,
      user,
      message: 'Profile updated successfully',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

// @desc    Change Password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new password' });
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password does not match' });
    }

    user.password = newPassword;
    await user.save();

    if (user.role === 'admin' || user.role === 'business') {
      await recordAuditLog({
        req,
        user,
        action: 'CHANGE PASSWORD',
        summary: `${user.role === 'admin' ? 'Super Admin' : 'Business account'} updated login password (${user.email})`,
        targetType: 'Auth',
        targetName: user.email,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error changing password' });
  }
};

// @desc    Forgot Password - Generates Reset Token
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({ success: false, message: 'No user registered with this email' });
    }

    // Generate reset token (6 character verification code for easy entry)
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedToken = crypto.createHash('sha256').update(resetCode).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'If this account is registered, contact your Super Admin for password reset assistance.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error in forgot password' });
  }
};

// @desc    Reset Password with Token
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { code, password } = req.body;

    if (!code || !password) {
      return res.status(400).json({ success: false, message: 'Please provide reset code and new password' });
    }

    const hashedToken = crypto.createHash('sha256').update(code.trim()).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now login.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error resetting password' });
  }
};
