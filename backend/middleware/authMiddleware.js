const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token is invalid - user not found'
      });
    }

    req.userId = user._id;
    req.user = user;
    next();

  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Token is invalid or expired'
    });
  }
};

const authorize = (...roles) => {
  return async (req, res, next) => {
    const user = await User.findById(req.userId);
    
    if (!roles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

// Export properly
module.exports = {
  authMiddleware,
  authorize
};