const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// Authentication middleware
const auth = async (req, res, next) => {
    try {
        // Get token from Authorization header OR from httpOnly cookie
        let token = req.header('Authorization')?.replace('Bearer ', '');

        // If no Authorization header, check for cookie
        if (!token) {
            token = req.cookies?.authToken;
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No authentication token, access denied'
            });
        }

        // Verify token
        const jwtSecret = process.env.JWT_SECRET;
        const isPlaceholder = !jwtSecret || jwtSecret === 'your-super-secret-jwt-key-change-this-in-production';

        if (isPlaceholder) {
            if (process.env.NODE_ENV === 'production') {
                console.error('⛔ JWT_SECRET is missing or insecure in production.');
                return res.status(500).json({
                    success: false,
                    message: 'Authentication service is not configured'
                });
            }
            console.warn('⚠️  WARNING: Using dev-only JWT secret fallback.');
        }

        const decoded = jwt.verify(token, isPlaceholder ? 'dev-only-insecure-jwt-secret' : jwtSecret);

        // Find admin
        const admin = await Admin.findById(decoded.id).select('-password');

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Token is not valid'
            });
        }

        if (!admin.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Admin account is deactivated'
            });
        }

        // Add admin to request object
        req.admin = admin;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(401).json({
            success: false,
            message: 'Token is not valid'
        });
    }
};

// Check if admin is superadmin
const isSuperAdmin = (req, res, next) => {
    if (req.admin && req.admin.role === 'superadmin') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Access denied. Superadmin privileges required.'
        });
    }
};

// Check if user/admin is admin
const isAdmin = (req, res, next) => {
    if (req.admin && (req.admin.role === 'admin' || req.admin.role === 'superadmin')) {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }
};

// Alias verifyToken to auth for consistency
const verifyToken = auth;
const authenticateToken = auth;

module.exports = auth;
module.exports.verifyToken = verifyToken;
module.exports.authenticateToken = authenticateToken;
module.exports.isSuperAdmin = isSuperAdmin;
module.exports.isAdmin = isAdmin;
