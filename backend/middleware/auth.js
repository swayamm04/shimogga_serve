const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Business = require('../models/Business');
const { syncBusinessAndOwnerState } = require('../utils/subscriptionSync');

// Protect routes: verify JWT in Bearer header
exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'metalindustry_secret_key_123'
      );
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User no longer exists' });
      }

      if (req.user.role === 'business') {
        const business = await Business.findOne({ owner: req.user._id });
        if (business) {
          await syncBusinessAndOwnerState(business, User);
        }
        const refreshedUser = await User.findById(req.user._id).select('-password');
        if (refreshedUser) {
          req.user = refreshedUser;
        }
      }

      if (req.user.role !== 'admin' && req.user.isActive === false) {
        return res.status(401).json({
          success: false,
          message:
            'Your business subscription has expired and your login credentials are temporarily inactive. Please contact the Super Admin to renew.',
        });
      }

      next();
    } catch (err) {
      console.error('Auth verification error:', err.message);
      return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Authorize roles (e.g. 'admin', 'business')
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role "${req.user ? req.user.role : 'none'}" is not authorized to access this route`,
      });
    }
    next();
  };
};
