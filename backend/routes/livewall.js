// Live Social Wall on the website: buy with Razorpay, then run the wall from the customer portal.
// Rule that everything here depends on: an event is only ever created from a paid order, and guests,
// the big screen and the approval page all look up an event first. No payment, no wall.
const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const QRCode = require('qrcode');
const rateLimit = require('express-rate-limit');
const connectDB = require('../config/db');
const gst = require('../config/gst');
const { Account, Order, Event, Post, Hit } = require('../models/LiveWall');
const { validatePaymentSignature } = require('../utils/razorpayUtils');
const { hasBlockedWord, hasLink } = require('../utils/liveWallWords');
const { sendLiveWallReceipt, sendLiveWallReset } = require('../services/liveWallEmail');

const PRICE = 30000 * 100; // paise, before GST. The browser never sends an amount.
const MAX_POSTS = 500;
const KEEP_DAYS = 30; // guests' posts are erased this many days after the event
const LOOKS = ['orange', 'white', 'navy'];
const COOKIE = 'lw_account';
const SITE = 'https://www.brandmarksolutions.site';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* ---------- small helpers ---------- */
const fail = (status, message) => Object.assign(new Error(message), { status });
// eslint-disable-next-line no-control-regex
const text = (v, max) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max);
const random = (n, abc = 'abcdefghjkmnpqrstuvwxyz23456789') => Array.from({ length: n }, () => abc[crypto.randomInt(abc.length)]).join('');
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const addDays = (d, n) => { const x = new Date(`${d}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const validDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && addDays(d, 0) === d;
const expiry = (day) => new Date(`${addDays(day, KEEP_DAYS + 1)}T00:00:00+05:30`);
const priceView = () => { const q = gst.quote(PRICE); return { price: PRICE / 100, gstRate: q.rate, gst: q.gst / 100, total: q.total / 100 }; };
const isOpen = (e) => e.open && today() <= addDays(e.date, 2);

const secret = () => {
    const s = process.env.JWT_SECRET;
    if (!s) throw new Error('JWT_SECRET is not set');
    return crypto.createHmac('sha256', s).update('live-wall').digest('hex'); // separate from admin logins
};
const mac = (s) => crypto.createHmac('sha256', secret()).update(s).digest('base64url').slice(0, 22);
const same = (a, b) => { const h = (s) => crypto.createHash('sha256').update(String(s)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const photoKey = (id) => mac(`photo:${id}`);
const passwordStamp = (a) => mac(`pw:${a.passwordHash}`); // changes with the password, which ends old logins and reset links

const siteUrl = (req) => (process.env.NODE_ENV === 'production' ? SITE : `${req.protocol}://${req.get('host')}`);
const guestUrl = (req, e) => `${siteUrl(req)}/live-wall/e/${e.code}`;
const qrFor = (url) => QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0B2C4D' } });
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
async function limit(key, max, message) {
    if (await Hit.countDocuments({ key: mac(key), at: { $gt: new Date(Date.now() - 15 * 60000) } }) >= max) throw fail(429, message);
}
const hit = (key) => Hit.create({ key: mac(key) });

/* ---------- photos ---------- */
async function readPhoto(b64, max, { alpha = false } = {}) {
    if (typeof b64 !== 'string') throw fail(400, 'Please choose a photo.');
    const sharp = require('sharp'); // loaded here so a problem with it can never take the rest of the site's API down
    try {
        const img = sharp(Buffer.from(b64.replace(/^data:[^,]*,/, ''), 'base64'), { limitInputPixels: 50000000 });
        const { format } = await img.metadata();
        if (!['jpeg', 'png', 'webp'].includes(format)) throw new Error('type');
        // Re-encoding keeps only the picture and drops everything else, including the location phones add.
        const r = img.rotate().resize(max, max, { fit: 'inside', withoutEnlargement: true });
        const out = await (alpha ? r : r.flatten({ background: '#fff' })).webp({ quality: 76 }).toBuffer({ resolveWithObject: true });
        return { data: out.data, w: out.info.width, h: out.info.height };
    } catch (e) {
        throw fail(400, 'That file could not be read as a photo. Please try another one.');
    }
}
// The whole website shares one database, so stop well before it is full.
let space = { at: 0, mb: 0 };
async function usedMb() {
    if (Date.now() - space.at > 60000) {
        const s = await mongoose.connection.db.stats();
        space = { at: Date.now(), mb: (s.dataSize + s.indexSize) / 1048576 };
    }
    return space.mb;
}
const maxMb = () => Number(process.env.LIVE_WALL_MAX_DB_MB || 420); // MongoDB's free plan holds 512 MB

/* ---------- Razorpay ---------- */
let testClient = null;
function razorpay() {
    if (testClient) return testClient;
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw fail(503, 'Online payment is not available right now. Please message us on WhatsApp.');
    const Razorpay = require('razorpay');
    return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}
// Marks an order paid only when Razorpay itself says the full amount was captured for that order.
async function settle(order, found) {
    let payment = found;
    if (payment.order_id !== order.orderId || payment.amount !== order.amount || payment.currency !== 'INR') return false;
    if (payment.status === 'authorized') payment = await razorpay().payments.capture(payment.id, order.amount, 'INR');
    if (payment.status !== 'captured' || payment.amount_refunded) return false;
    const now = await Order.findOneAndUpdate({ _id: order._id, status: 'created' }, { status: 'paid', paymentId: payment.id, paidAt: new Date() }, { new: true });
    if (now) {
        const account = await Account.findById(order.account);
        await sendLiveWallReceipt({ account, order: now, portalUrl: `${SITE}/live-wall/portal` }); // never throws
    }
    return true;
}
// Covers a closed browser or lost signal right after paying: asks Razorpay about recent unfinished orders.
async function settleOpenOrders(accountId) {
    const open = await Order.find({ account: accountId, status: 'created', createdAt: { $gt: new Date(Date.now() - 7 * 86400000) } }).sort({ createdAt: -1 }).limit(4);
    await Promise.all(open.map(async (order) => {
        try {
            const { items = [] } = await razorpay().orders.fetchPayments(order.orderId);
            const paid = items.find((p) => ['captured', 'authorized'].includes(p.status));
            if (paid) await settle(order, paid);
        } catch (e) { console.error('live wall payment check:', e.error?.description || e.message); }
    }));
}

/* ---------- router ---------- */
const router = express.Router();
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
// Everyone at a venue shares one internet address, so this is far looser than the limit on the rest of the API.
router.use(rateLimit({ windowMs: 60000, max: 1500, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests. Please wait a minute.' } }));
router.use(wrap(async (req, res, next) => {
    try { await connectDB(); } catch (e) { throw fail(503, 'The service is not available right now. Please try again in a minute.'); }
    next();
}));
// Every change must be JSON, which another website cannot send with a visitor's login cookie.
router.use((req, res, next) => (['POST', 'PUT', 'DELETE'].includes(req.method) && !req.is('application/json') ? next(fail(415, 'Please reload the page and try again.')) : next()));

router.get('/status', wrap(async (req, res) => {
    let photos = true;
    try { await require('sharp')({ create: { width: 2, height: 2, channels: 3, background: '#fff' } }).webp().toBuffer(); } catch (e) { photos = false; }
    const payments = !!(testClient || (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET));
    const room = await usedMb() < maxMb() - 90; // room for one more full event
    res.json({ ...priceView(), ...(gst.ourGstin() && { states: gst.STATES, ourState: gst.ourGstin().slice(0, 2) }), ready: photos && payments && room, photos, payments, room });
}));

/* ---------- customer account ---------- */
const cookieOptions = () => ({ httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/api/live-wall' });
function logIn(res, account) {
    const token = jwt.sign({ id: String(account._id), v: passwordStamp(account) }, secret(), { expiresIn: '30d', audience: 'login' });
    res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: 30 * 86400000 });
}
const customer = wrap(async (req, res, next) => {
    let account = null;
    try {
        const t = jwt.verify(req.cookies?.[COOKIE] || '', secret(), { audience: 'login', algorithms: ['HS256'] });
        account = await Account.findById(t.id);
        if (account && !same(t.v, passwordStamp(account))) account = null;
    } catch (e) { account = null; }
    if (!account) throw fail(401, 'Please log in.');
    req.account = account;
    next();
});
const goodPassword = (p) => { if (typeof p !== 'string' || p.length < 8 || p.length > 72) throw fail(400, 'Choose a password of at least 8 characters.'); return p; };

router.post('/signup', wrap(async (req, res) => {
    const b = req.body || {}, name = text(b.name, 80), email = text(b.email, 120).toLowerCase(), phone = text(b.phone, 20).replace(/[\s()-]/g, '');
    if (!name) throw fail(400, 'Please write your name.');
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(email)) throw fail(400, 'Please check your email address.');
    if (!/^\+?\d{10,14}$/.test(phone)) throw fail(400, 'Please check your phone number.');
    const password = goodPassword(b.password);
    await limit(`signup:${req.ip}`, 20, 'Too many tries. Please wait 15 minutes.');
    await hit(`signup:${req.ip}`);
    let account;
    try { account = await Account.create({ name, email, phone, passwordHash: await bcrypt.hash(password, 10) }); }
    catch (e) { if (e.code === 11000) throw fail(409, 'This email already has an account. Please log in.'); throw e; }
    logIn(res, account);
    res.status(201).json({ ok: true });
}));
router.post('/login', wrap(async (req, res) => {
    const email = text(req.body?.email, 120).toLowerCase();
    const wait = 'Too many wrong tries. Please wait 15 minutes.';
    await Promise.all([limit(`login:${email}`, 8, wait), limit(`loginip:${req.ip}`, 30, wait)]);
    const account = await Account.findOne({ email });
    const ok = await bcrypt.compare(String(req.body?.password ?? ''), account?.passwordHash || '$2a$10$abcdefghijklmnopqrstuuKQyUeLr1TW8VPj1C8vHBbKhVK2lyh5y');
    if (!account || !ok) {
        await Promise.all([hit(`login:${email}`), hit(`loginip:${req.ip}`)]);
        throw fail(401, 'That email or password is not right.');
    }
    logIn(res, account);
    res.json({ ok: true });
}));
router.post('/logout', (req, res) => { res.clearCookie(COOKIE, cookieOptions()); res.json({ ok: true }); });

const resetToken = (a) => jwt.sign({ id: String(a._id), v: passwordStamp(a) }, secret(), { expiresIn: '1h', audience: 'reset' });
router.post('/forgot', wrap(async (req, res) => {
    const email = text(req.body?.email, 120).toLowerCase();
    await Promise.all([limit(`forgot:${email}`, 3, 'Please wait 15 minutes before asking again.'), limit(`forgotip:${req.ip}`, 10, 'Please wait 15 minutes before asking again.')]);
    await Promise.all([hit(`forgot:${email}`), hit(`forgotip:${req.ip}`)]);
    const account = await Account.findOne({ email });
    if (account) await sendLiveWallReset({ account, url: `${SITE}/live-wall/portal#reset=${resetToken(account)}` });
    res.json({ ok: true }); // the same answer either way, so nobody can test which emails are customers
}));
router.post('/reset', wrap(async (req, res) => {
    const password = goodPassword(req.body?.password);
    let account = null;
    try {
        const t = jwt.verify(String(req.body?.token || ''), secret(), { audience: 'reset', algorithms: ['HS256'] });
        account = await Account.findById(t.id);
        if (account && !same(t.v, passwordStamp(account))) account = null;
    } catch (e) { account = null; }
    if (!account) throw fail(400, 'This link has expired. Please ask for a new one.');
    account.passwordHash = await bcrypt.hash(password, 10);
    await account.save();
    logIn(res, account);
    res.json({ ok: true });
}));

const eventView = (e) => ({ id: e._id, name: e.name, subtitle: e.subtitle, prompt: e.prompt, ticker: e.ticker, look: e.look, date: e.date, open: e.open, live: isOpen(e), code: e.code, logo: e.hasLogo ?? !!e.logo, rev: e.rev });
router.get('/me', customer, wrap(async (req, res) => {
    await settleOpenOrders(req.account._id);
    const [unused, events] = await Promise.all([
        Order.countDocuments({ account: req.account._id, status: 'paid', event: null }),
        Event.find({ account: req.account._id }).select('-logo').sort({ date: -1 }).lean()
    ]);
    const counts = await Post.aggregate([{ $match: { event: { $in: events.map((e) => e._id) } } }, { $group: { _id: { e: '$event', s: '$status' }, n: { $sum: 1 } } }]);
    const count = (id, s) => counts.find((c) => String(c._id.e) === String(id) && c._id.s === s)?.n || 0;
    res.json({
        account: { name: req.account.name, email: req.account.email, phone: req.account.phone }, unused, ...priceView(),
        events: events.map((e) => ({ ...eventView(e), pending: count(e._id, 'pending'), approved: count(e._id, 'approved') }))
    });
}));

/* ---------- payment ---------- */
// What a GST invoice needs. Without our own GST number nothing is asked and nothing is added.
function taxFor(b, q) {
    if (!q.on) return undefined;
    const gstin = text(b.gstin, 15).toUpperCase(), business = text(b.business, 100), state = gstin ? gstin.slice(0, 2) : text(b.state, 2);
    if (gstin && !gst.validGstin(gstin)) throw fail(400, 'That GST number does not look right. Check it, or leave it empty.');
    if (gstin && !business) throw fail(400, 'Please add the business name for the GST invoice.');
    if (!gst.isState(state)) throw fail(400, 'Please choose your state.');
    return { base: q.base, rate: q.rate, gst: q.gst, ...gst.split(q.gst, state), state, gstin, business: gstin ? business : '', ourGstin: gst.ourGstin() };
}
router.post('/orders', customer, wrap(async (req, res) => {
    const { account } = req;
    await settleOpenOrders(account._id);
    if (await Order.exists({ account: account._id, status: 'paid', event: null })) return res.json({ alreadyPaid: true });
    const q = gst.quote(PRICE), tax = taxFor(req.body || {}, q);
    await limit(`order:${account._id}`, 10, 'Too many tries. Please wait 15 minutes.');
    if (await usedMb() >= maxMb() - 90) throw fail(503, 'We cannot take a new event online right now. Please message us on WhatsApp.');
    await hit(`order:${account._id}`);
    let made;
    try {
        made = await razorpay().orders.create({ amount: q.total, currency: 'INR', receipt: `lw_${Date.now()}_${random(5)}`, notes: { product: 'Live Social Wall, one event', name: account.name, email: account.email, phone: account.phone, ...(tax && { gst: `${tax.rate}%: Rs ${tax.gst / 100}`, state: gst.STATES[tax.state], buyer_gstin: tax.gstin || 'none' }) } });
    } catch (e) {
        if (e.status === 503) throw e;
        console.error('live wall order:', e.error?.description || e.message);
        throw fail(502, 'The payment could not be started. Please try again in a minute.');
    }
    await Order.create({ account: account._id, orderId: made.id, amount: q.total, tax });
    res.status(201).json({ orderId: made.id, amount: q.total, currency: 'INR', keyId: process.env.RAZORPAY_KEY_ID, name: account.name, email: account.email, phone: account.phone });
}));
router.post('/verify', customer, wrap(async (req, res) => {
    const b = req.body || {}, orderId = String(b.razorpay_order_id || ''), paymentId = String(b.razorpay_payment_id || '');
    const order = await Order.findOne({ orderId, account: req.account._id });
    if (!order || !paymentId || !validatePaymentSignature({ order_id: orderId, payment_id: paymentId }, String(b.razorpay_signature || ''), process.env.RAZORPAY_KEY_SECRET)) throw fail(400, 'This payment could not be confirmed. If money was taken, please message us on WhatsApp.');
    if (order.status === 'paid') return res.json({ paid: true });
    let paid = false;
    try { paid = await settle(order, await razorpay().payments.fetch(paymentId)); }
    catch (e) { console.error('live wall verify:', e.error?.description || e.message); }
    res.status(paid ? 200 : 202).json({ paid }); // not yet confirmed: the portal keeps asking Razorpay
}));

/* ---------- the customer's events ---------- */
function eventFields(b, old) {
    const pick = (k, max) => (b[k] === undefined && old ? old[k] : text(b[k], max));
    const f = { name: pick('name', 60), subtitle: pick('subtitle', 80), prompt: pick('prompt', 80), ticker: pick('ticker', 300), look: b.look ?? old?.look ?? 'orange', date: b.date ?? old?.date, open: b.open ?? old?.open ?? true };
    if (!f.name) throw fail(400, 'Please give the event a name.');
    if (!LOOKS.includes(f.look)) throw fail(400, 'Please choose a look.');
    if (typeof f.open !== 'boolean') throw fail(400, 'Please reload the page and try again.');
    if (!validDay(f.date)) throw fail(400, 'Please choose the event date.');
    if (!old || f.date !== old.date) {
        if (old && today() > old.date) throw fail(400, 'The event is over, so its date cannot be changed.'); // one payment is one event
        if (f.date < today() || f.date > addDays(today(), 365)) throw fail(400, 'Choose a date from today up to one year ahead.');
    }
    return f;
}
const mine = wrap(async (req, res, next) => {
    req.event = mongoose.isValidObjectId(req.params.id) ? await Event.findOne({ _id: req.params.id, account: req.account._id }) : null;
    if (!req.event) throw fail(404, 'Event not found.');
    next();
});
const bump = (id) => Event.updateOne({ _id: id }, { $inc: { rev: 1 } });

router.post('/events', customer, wrap(async (req, res) => {
    const f = eventFields(req.body || {}), _id = new mongoose.Types.ObjectId();
    // Uses up one paid order in a single step, so two quick clicks cannot make two events from one payment.
    const order = await Order.findOneAndUpdate({ account: req.account._id, status: 'paid', event: null }, { event: _id }, { sort: { paidAt: 1 } });
    if (!order) throw fail(402, 'Please pay for the Live Social Wall first.');
    try {
        await Event.create({ ...f, _id, account: req.account._id, order: order._id, code: random(8), modToken: crypto.randomBytes(18).toString('base64url') });
    } catch (e) { await Order.updateOne({ _id: order._id }, { event: null }); throw e; }
    res.status(201).json({ id: _id });
}));
router.get('/events/:id', customer, mine, wrap(async (req, res) => {
    const e = req.event, rows = await Post.aggregate([{ $match: { event: e._id } }, { $group: { _id: '$status', n: { $sum: 1 } } }]);
    const n = (s) => rows.find((r) => r._id === s)?.n || 0;
    res.json({ ...eventView(e), modToken: e.modToken, url: guestUrl(req, e), qr: await qrFor(guestUrl(req, e)), max: MAX_POSTS, keepUntil: addDays(e.date, KEEP_DAYS), dateLocked: today() > e.date, stats: { pending: n('pending'), approved: n('approved'), total: n('pending') + n('approved') + n('rejected') } });
}));
router.put('/events/:id', customer, mine, wrap(async (req, res) => {
    const f = eventFields(req.body || {}, req.event);
    await Event.updateOne({ _id: req.event._id }, { $set: f, $inc: { rev: 1 } });
    if (f.date !== req.event.date) await Post.updateMany({ event: req.event._id }, { expireAt: expiry(f.date) });
    res.json({ ok: true });
}));
router.post('/events/:id/logo', customer, mine, wrap(async (req, res) => {
    const logo = req.body?.image ? (await readPhoto(req.body.image, 500, { alpha: true })).data : null;
    await Event.updateOne({ _id: req.event._id }, { ...(logo ? { $set: { logo } } : { $unset: { logo: 1 } }), $inc: { rev: 1 } });
    res.json({ ok: true });
}));
router.post('/events/:id/new-approve-link', customer, mine, wrap(async (req, res) => {
    await Event.updateOne({ _id: req.event._id }, { modToken: crypto.randomBytes(18).toString('base64url') });
    res.json({ ok: true });
}));
router.get('/events/:id/photos', customer, mine, wrap(async (req, res) => {
    const posts = await Post.find({ event: req.event._id, status: 'approved' }).select('name message w createdAt').sort({ createdAt: 1 }).lean();
    res.json(posts.map((p) => ({ name: p.name, message: p.message, at: p.createdAt, photo: p.w ? `/api/live-wall/photo/${p._id}/full` : null })));
}));

/* ---------- guests ---------- */
const byCode = wrap(async (req, res, next) => {
    req.event = await Event.findOne({ code: String(req.params.code) }).select('-logo').lean();
    if (!req.event) throw fail(404, 'This link is not right. Please scan the QR code again.');
    req.event.hasLogo = !!(await Event.exists({ _id: req.event._id, logo: { $type: 'binData' } }));
    next();
});
const publicEvent = (e) => ({ name: e.name, subtitle: e.subtitle, prompt: e.prompt, ticker: e.ticker, look: e.look, open: isOpen(e), logo: e.hasLogo ? `/api/live-wall/logo/${e.code}?v=${e.rev}` : null });

router.get('/guest/:code', byCode, (req, res) => res.json(publicEvent(req.event)));
router.post('/guest/:code', byCode, wrap(async (req, res) => {
    const e = req.event, b = req.body || {};
    if (!isOpen(e)) throw fail(403, 'This wall is not taking new posts right now.');
    if (b.consent !== true) throw fail(400, 'Please tick the box to agree before sharing.');
    if (typeof b.id !== 'string' || !UUID.test(b.id)) throw fail(400, 'Please reload the page and try again.');
    const name = text(b.name, 40), message = text(b.message, 160).replace(/\s+/g, ' ');
    if (!b.photo && !message) throw fail(400, 'Add a photo or write a message first.');
    if (await Post.exists({ _id: b.id })) return res.json({ ok: true }); // a phone retrying after a bad connection
    const device = mac(`device:${text(b.device, 64)}`), ip = mac(`ip:${req.ip}`), since = { $gt: new Date(Date.now() - 60000) };
    const [total, byDevice, byIp] = await Promise.all([Post.countDocuments({ event: e._id }), Post.countDocuments({ event: e._id, device, createdAt: since }), Post.countDocuments({ event: e._id, ip, createdAt: since })]);
    if (total >= MAX_POSTS) throw fail(403, 'This wall is full. Thank you for sharing!');
    if (byDevice >= 6 || byIp >= 120) throw fail(429, 'That was quick! Please wait a minute and try again.');
    let full = null, thumb = null;
    if (b.photo) {
        if (await usedMb() >= maxMb()) throw fail(507, 'Photo storage is full. Please tell the organiser.');
        full = await readPhoto(b.photo, 1400);
        thumb = await readPhoto(full.data.toString('base64'), 420);
    }
    try {
        await Post.create({ _id: b.id, event: e._id, name, message, flagged: hasBlockedWord(`${name} ${message}`) || hasLink(`${name} ${message}`), photo: full?.data, thumb: thumb?.data, w: full?.w, h: full?.h, device, ip, expireAt: expiry(e.date) });
    } catch (x) { if (x.code !== 11000) throw x; }
    res.status(201).json({ ok: true });
}));

/* ---------- big screen ---------- */
router.get('/wall/:code', byCode, wrap(async (req, res) => {
    const e = req.event, open = isOpen(e), rev = `${e.rev}-${open ? 1 : 0}`;
    if (req.query.rev === rev) return res.json({ rev, same: true });
    const posts = await Post.find({ event: e._id, status: 'approved' }).select('name message w h').sort({ decidedAt: -1, _id: 1 }).limit(80).lean();
    const url = guestUrl(req, e);
    res.json({ rev, event: publicEvent(e), url, qr: await qrFor(url), posts: posts.map((p) => ({ id: p._id, name: p.name, message: p.message, w: p.w, h: p.h, photo: p.w ? `/api/live-wall/photo/${p._id}/full` : null })) });
}));
router.get('/photo/:id/:size', wrap(async (req, res) => {
    const field = req.params.size === 'thumb' ? 'thumb' : 'photo';
    const p = UUID.test(req.params.id) ? await Post.findById(req.params.id).select(`${field} status`).lean() : null;
    if (!p?.[field] || (p.status !== 'approved' && !same(req.query.k ?? '', photoKey(p._id)))) throw fail(404, 'Not found.');
    res.set({ 'Content-Type': 'image/webp', 'Cache-Control': 'private, max-age=86400', 'X-Robots-Tag': 'noindex' }).end(p[field].buffer);
}));
router.get('/logo/:code', wrap(async (req, res) => {
    const e = await Event.findOne({ code: String(req.params.code) }).select('logo').lean();
    if (!e?.logo) throw fail(404, 'Not found.');
    res.set({ 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' }).end(e.logo.buffer);
}));

/* ---------- approving posts: a secret link the customer can give to their team ---------- */
const moderator = wrap(async (req, res, next) => {
    const token = req.get('x-mod-token') || '';
    req.event = token ? await Event.findOne({ modToken: token }).select('-logo').lean() : null;
    if (!req.event) throw fail(404, 'This approval link is not right. Ask the organiser for the new one.');
    next();
});
router.get('/mod', moderator, wrap(async (req, res) => {
    const e = req.event, status = ['approved', 'rejected'].includes(req.query.status) ? req.query.status : 'pending';
    const [posts, rows] = await Promise.all([
        Post.find({ event: e._id, status }).select('name message status flagged w').sort(status === 'pending' ? { createdAt: 1 } : { decidedAt: -1 }).limit(60).lean(),
        Post.aggregate([{ $match: { event: e._id } }, { $group: { _id: '$status', n: { $sum: 1 } } }])
    ]);
    const counts = { pending: 0, approved: 0, rejected: 0 };
    rows.forEach((r) => { counts[r._id] = r.n; });
    const url = (p, size) => (p.w ? `/api/live-wall/photo/${p._id}/${size}?k=${photoKey(p._id)}` : null);
    res.json({ event: { name: e.name, look: e.look, open: e.open, live: isOpen(e) }, counts, posts: posts.map((p) => ({ id: p._id, name: p.name, message: p.message, status: p.status, flagged: p.flagged, thumb: url(p, 'thumb'), photo: url(p, 'full') })) });
}));
router.post('/mod/posts', moderator, wrap(async (req, res) => {
    const { ids, action } = req.body || {};
    if (!Array.isArray(ids) || !ids.length || ids.length > 60 || !ids.every((i) => typeof i === 'string' && UUID.test(i))) throw fail(400, 'Choose at least one post.');
    const where = { event: req.event._id, _id: { $in: ids } };
    let n;
    if (action === 'approve' || action === 'reject') {
        const status = action === 'approve' ? 'approved' : 'rejected';
        n = (await Post.updateMany({ ...where, status: { $ne: status } }, { status, decidedAt: new Date() })).modifiedCount;
    } else if (action === 'delete') n = (await Post.deleteMany({ ...where, status: 'rejected' })).deletedCount;
    else throw fail(400, 'Unknown action.');
    if (n) await bump(req.event._id);
    res.json({ changed: n });
}));
router.post('/mod/open', moderator, wrap(async (req, res) => {
    await Event.updateOne({ _id: req.event._id }, { $set: { open: req.body?.open === true }, $inc: { rev: 1 } });
    res.json({ ok: true });
}));

router.use((req, res, next) => next(fail(404, 'Not found.')));
// eslint-disable-next-line no-unused-vars
router.use((err, req, res, next) => {
    const status = err.status || 500, known = err.status && !err.type;
    if (status >= 500 && !known) console.error('live wall:', err);
    res.status(status).json({ success: false, message: known ? err.message : 'Something went wrong. Please try again.' });
});

module.exports = router;
module.exports.useTestRazorpay = (client) => { if (process.env.NODE_ENV === 'production') throw new Error('not in production'); testClient = client; };
module.exports.resetToken = resetToken;
module.exports.PRICE = PRICE;
