/**
 * Try the paid Live Social Wall on this computer: http://localhost:4180/services/live-social-wall
 *   node backend/scripts/livewall-dev.js      (build the site first: npm run build in brandmark-react)
 * Also tries the course checkout: http://localhost:4180/enroll/digital-marketing
 * Uses a throwaway in-memory database and a pretend Razorpay, so no real money or data is touched.
 */
const crypto = require('crypto');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

(async () => {
    const mongo = await MongoMemoryServer.create();
    // Set before server.js reads .env, which never replaces values that already exist.
    Object.assign(process.env, { MONGODB_URI: mongo.getUri('livewall_dev'), NODE_ENV: 'development', JWT_SECRET: 'dev-only-local-jwt-secret', RAZORPAY_KEY_ID: 'rzp_test_pretend', RAZORPAY_KEY_SECRET: 'pretend-secret', EMAIL_USER: '', COMPANY_GSTIN: process.env.TRY_GST ? '10AAAAA0000A1ZH' : '' }); // TRY_GST=1 shows the page with GST, using a made-up number of ours
    const express = require('express');
    const api = require('../server');
    const payments = {}, orders = {};
    const bank = {
        orders: {
            create: async (o) => { const id = `order_${crypto.randomBytes(6).toString('hex')}`; orders[id] = { id, ...o }; return orders[id]; },
            fetch: async (id) => { if (!orders[id]) throw Object.assign(new Error('not found'), { statusCode: 400 }); return orders[id]; },
            fetchPayments: async (id) => ({ items: Object.values(payments).filter((p) => p.order_id === id) })
        },
        payments: { fetch: async (id) => payments[id], capture: async (id) => payments[id] }
    };
    require('../routes/livewall').useTestRazorpay(bank);
    require('../services/coursePayments').useTestRazorpay(bank);
    const dist = path.join(__dirname, '../../brandmark-react/dist');
    const app = express();
    // Plays the bank's part: "pays" an order and signs it the way Razorpay does.
    app.post('/pretend-pay/:order', (req, res) => {
        const id = `pay_${crypto.randomBytes(6).toString('hex')}`, order = req.params.order;
        payments[id] = { id, order_id: order, amount: orders[order].amount, currency: 'INR', status: 'captured', amount_refunded: 0 };
        res.json({ razorpay_order_id: order, razorpay_payment_id: id, razorpay_signature: crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${order}|${id}`).digest('hex') });
    });
    app.use((req, res, next) => (req.path.startsWith('/api/') ? api(req, res, next) : next()));
    app.use(express.static(dist, { extensions: ['html'] }));
    app.use((req, res) => res.sendFile(path.join(dist, 'app-shell', 'index.html')));
    app.listen(4180, () => console.log('Live Social Wall test site: http://localhost:4180/services/live-social-wall'));
    for (const s of ['SIGINT', 'SIGTERM']) process.on(s, async () => { await mongo.stop(); process.exit(0); });
})();
