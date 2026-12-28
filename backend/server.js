require('dotenv').config({ path: __dirname + '/.env' });

// STARTUP LOG - Should appear immediately
console.log('🚀 ============================================');
console.log('🚀 BrandMark Backend Starting Up...');
console.log('🚀 Time:', new Date().toISOString());
console.log('🚀 Environment:', process.env.NODE_ENV || 'production');
console.log('🚀 ============================================');

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');

const app = express();

// Trust proxy (Render/Load Balancer) so rate-limit works with X-Forwarded-For
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet());
app.use(compression());
app.use(cookieParser()); // Parse cookies for CSRF tokens

// Enhanced Security Headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
});

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
// The Live Social Wall has its own limits: a big screen asks for news every few seconds and all guests share one address.
app.use('/api/', (req, res, next) => (req.originalUrl.startsWith('/api/live-wall/') ? next() : limiter(req, res, next)));

// STRONGER rate limiting for forms
const formLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10 // limit each IP to 10 requests per hour
});

// CORS Configuration
const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5500',
    'http://localhost:5000',
    'http://localhost:5001',
    'https://brandmarksolutions.site',
    'https://www.brandmarksolutions.site',
    'null'
];

const CORS_ALLOWED_HEADERS = 'Content-Type, Authorization, X-CSRF-Token, X-API-Key';
const CORS_ALLOWED_METHODS = 'GET,POST,PUT,DELETE,PATCH,OPTIONS';

const allowNullOrigin = process.env.NODE_ENV !== 'production';

// Ensure file:// (Origin: null) requests get CORS headers only in non-production environments.
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (allowNullOrigin && (!origin || origin === 'null')) {
        res.setHeader('Access-Control-Allow-Origin', 'null');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', CORS_ALLOWED_METHODS);
        res.setHeader('Access-Control-Allow-Headers', CORS_ALLOWED_HEADERS);
        res.setHeader('Vary', 'Origin');

        if (req.method === 'OPTIONS') {
            return res.sendStatus(204);
        }
    }
    next();
});

app.use(cors({
    origin: function (origin, callback) {
        // Allow server-to-server / curl requests without an Origin header.
        if (!origin) return callback(null, true);
        if (origin === 'null') return callback(null, allowNullOrigin);

        if (process.env.NODE_ENV === 'development') {
            return callback(null, true); // Allow all in development
        }

        if (allowedOrigins.indexOf(origin) === -1) {
            // Do not throw here; returning false avoids turning CORS mismatch into 500s.
            return callback(null, false);
        }
        return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-API-Key'],
    optionsSuccessStatus: 204
}));

// Body Parser Middleware with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Live Social Wall (paid by Razorpay). Mounted before the sanitizers below, which would alter passwords and guests' messages;
// the router checks every field's type itself and never puts request objects into a query.
app.use('/api/live-wall', require('./routes/livewall'));

// Additional Security Middleware
app.use(mongoSanitize()); // Prevent MongoDB injection attacks
app.use(xss()); // Prevent XSS attacks by sanitizing user input
app.use(hpp()); // Prevent HTTP Parameter Pollution

// ============= CSRF PROTECTION =============
// Signed, stateless CSRF tokens: "<random>.<issuedAtMs>.<hmac>".
// Stateless so they work on serverless hosts (Vercel), where the request that issues a token
// and the request that uses it can run in different instances that share no memory.
const CSRF_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const EPHEMERAL_CSRF_SECRET = crypto.randomBytes(32).toString('hex');
const csrfSecret = () => {
    const configured = process.env.CSRF_SECRET || process.env.JWT_SECRET;
    if (configured) return configured;
    if (process.env.NODE_ENV === 'production') {
        throw new Error('CSRF_SECRET or JWT_SECRET must be set in production');
    }
    return EPHEMERAL_CSRF_SECRET;
};
const csrfSign = (payload) => crypto.createHmac('sha256', csrfSecret()).update(payload).digest('hex');

app.get('/api/csrf-token', (req, res) => {
    const payload = `${crypto.randomBytes(16).toString('hex')}.${Date.now()}`;
    res.json({ token: `${payload}.${csrfSign(payload)}` });
});

// Validate CSRF tokens
function validateCsrfToken(req, res, next) {
    const token = String(req.get('X-CSRF-Token') || (req.body && req.body.csrf_token) || '');
    const [rand, issued, sig] = token.split('.');
    const payload = `${rand}.${issued}`;
    const expected = rand && issued ? csrfSign(payload) : '';
    const fresh = Number(issued) > 0 && Date.now() - Number(issued) < CSRF_TTL_MS;
    const valid = sig && expected && sig.length === expected.length &&
        crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) && fresh;

    if (!valid) {
        return res.status(403).json({
            success: false,
            message: 'CSRF token validation failed'
        });
    }
    next();
}

// ─── Meta Webhooks (MUST be mounted BEFORE CSRF — Meta does not send CSRF tokens) ───
// Raw body is needed for Meta signature verification
app.use('/api/webhooks', require('./routes/webhookRoutes'));
console.log('✅ Meta webhook routes loaded (pre-CSRF)');

// Apply rate limiting (POST submissions) & CSRF protection to form routes
const postOnlyFormLimiter = (req, res, next) => (req.method === 'POST' ? formLimiter(req, res, next) : next());
for (const route of ['/api/contact', '/api/careers', '/api/newsletter', '/api/quotes', '/api/audit']) {
    app.use(route, postOnlyFormLimiter, validateCsrfToken);
}
app.post('/api/leads/strategy', formLimiter, validateCsrfToken);


// Apply CSRF protection to admin endpoints
app.post('/api/admin/login', validateCsrfToken);
app.post('/api/admin/logout', validateCsrfToken);

// Static Files for Uploads
app.use('/uploads', express.static('uploads'));

// Database Connection
const connectDB = require('./config/db');

// Eager connection attempt on server start (non-blocking)
if (process.env.MONGODB_URI) {
    connectDB().catch(err => {
        console.warn('⚠️  Initial MongoDB connection attempt:', err.message);
    });
} else {
    console.log('⚠️  MONGODB_URI not configured. Database routes will return 503 until configured.');
}

// Database connection middleware for routes requiring MongoDB
const requireDb = async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error(`❌ [DB Error] ${req.method} ${req.path}:`, err.message);
        return res.status(503).json({
            success: false,
            message: 'Service temporarily unavailable due to a database connectivity issue.',
            ...(process.env.NODE_ENV !== 'production' ? { error: err.message } : {})
        });
    }
};

// Prevent unhandled rejections from crashing the server
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
});

// Routes
console.log('🔧 Loading routes...');
app.use('/api/contact', requireDb, require('./routes/contact'));
console.log('✅ Contact routes loaded');
app.use('/api/careers', requireDb, require('./routes/careers'));
console.log('✅ Careers routes loaded');
app.use('/api/newsletter', requireDb, require('./routes/newsletter'));
console.log('✅ Newsletter routes loaded');
app.use('/api/blog', requireDb, require('./routes/blog'));
console.log('✅ Blog routes loaded');
app.use('/api/ai-tutor', require('./routes/ai-tutor'));
console.log('✅ AI Tutor routes loaded');
app.use('/api/tutor', require('./routes/tutor'));
console.log('✅ Tutor compatibility route loaded');
app.use('/api/generate-voice', require('./routes/generate-voice'));
console.log('✅ Voice generation routes loaded');
app.use('/api/admin', requireDb, require('./routes/admin'));
console.log('✅ Admin routes loaded');
app.use('/api/chat', require('./routes/chat'));
console.log('✅ Chat routes loaded');
app.use('/api/quotes', requireDb, require('./routes/quotes'));
console.log('✅ Quotes routes loaded');
const coursesRoutes = require('./routes/courses');
console.log('✅ Courses routes required');
app.use('/api/courses', requireDb, coursesRoutes);
console.log('✅ Courses routes mounted');
app.use('/api/quiz', requireDb, require('./routes/quiz'));
console.log('✅ Quiz routes loaded');
app.use('/api/students', requireDb, require('./routes/students'));
console.log('✅ Students routes loaded');
app.use('/api/analytics', require('./routes/analytics'));
console.log('✅ Analytics routes loaded');
app.use('/api/audit', requireDb, require('./routes/audit'));
console.log('✅ Audit routes loaded');
app.use('/api/social', require('./routes/socialRoutes'));
console.log('✅ Social automation routes loaded');
// Consent-based lead marketplace (CSRF on every write)
app.use('/api/marketplace', (req, res, next) => (req.method === 'GET' ? next() : validateCsrfToken(req, res, next)));
app.use('/api/marketplace', requireDb, require('./routes/marketplace'));
console.log('✅ Lead marketplace routes loaded');
// "Request Strategy Outline" enquiries: saved first, then handed to the n8n lead-capture workflow
app.use('/api/leads', requireDb, require('./routes/leads'));
console.log('✅ Strategy request routes loaded');


// Health Check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'BrandMark API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Database Health & Connectivity Diagnostic
app.get('/api/health/db', async (req, res) => {
    try {
        await connectDB();
        res.json({
            status: 'OK',
            database: 'MongoDB',
            state: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
            host: mongoose.connection.host,
            name: mongoose.connection.name || 'brandmark',
            timestamp: new Date().toISOString()
        });
    } catch (err) {
        res.status(503).json({
            status: 'ERROR',
            database: 'MongoDB',
            message: 'Cannot connect to MongoDB',
            error: err.message,
            timestamp: new Date().toISOString()
        });
    }
});

// N8N Connectivity Diagnostic
app.get('/api/health/n8n', async (req, res) => {
    try {
        const { pingN8n } = require('./services/n8nWebhookService');
        const webhookUrl = process.env.N8N_WEBHOOK_URL || 'not configured';
        const reachable = await pingN8n();
        res.json({
            n8n_reachable: reachable,
            webhook_configured: webhookUrl !== 'not configured',
            webhook_host: webhookUrl.replace(/\/webhook.*$/, '') || 'N/A',
            timestamp: new Date().toISOString()
        });
    } catch (err) {
        res.status(500).json({ n8n_reachable: false, error: err.message });
    }
});

// Social Ecosystem Health Check
app.get('/api/health/social', async (req, res) => {
    try {
        const geminiConfigured = !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here');
        const metaConfigured   = !!process.env.META_ACCESS_TOKEN;
        const linkedinConfigured = !!process.env.LINKEDIN_ACCESS_TOKEN;
        const webhookConfigured  = !!process.env.META_VERIFY_TOKEN;
        res.json({
            status: 'OK',
            services: {
                gemini_ai:    { configured: geminiConfigured, model: 'gemini-1.5-flash', tier: 'free-15rpm' },
                meta_cloud:   { configured: metaConfigured,   channels: ['whatsapp', 'instagram', 'facebook'] },
                linkedin:     { configured: linkedinConfigured, tier: 'free' },
                meta_webhook: { configured: webhookConfigured, path: '/api/webhooks/meta' }
            },
            timestamp: new Date().toISOString()
        });
    } catch (err) {
        res.status(500).json({ status: 'ERROR', error: err.message });
    }
});


// Debug: Test order route
app.get('/api/test-order-route', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Order route test endpoint working',
        timestamp: new Date().toISOString()
    });
});

// Enhanced Error Handling Middleware (must be last)
const { errorHandler } = require('./utils/errorHandler');

// 404 Handler (before error handler)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString()
    });
});

// Global error handler (MUST be last middleware)
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

// Only listen if executed directly (not when imported by Vercel's serverless function)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📍 Environment: ${process.env.NODE_ENV}`);
    });
}

// Export for Vercel
module.exports = app;
