const crypto = require('crypto');
const express = require('express');
const cookieParser = require('cookie-parser');
const request = require('supertest');
const mongoose = require('mongoose');
const sharp = require('sharp');
const { MongoMemoryServer } = require('mongodb-memory-server');
const router = require('../routes/livewall');
const { Account, Order, Event, Post, Hit } = require('../models/LiveWall');
const { taxTable } = require('../services/liveWallEmail');

const API = '/api/live-wall';
const day = (n) => new Date(Date.now() + n * 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const sign = (o, p) => crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${o}|${p}`).digest('hex');
const event = { name: 'Asha weds Ravi', date: day(5), look: 'orange' };

// Stands in for Razorpay. No test ever talks to the real one.
const bank = { payments: {}, orders: [], down: false };
const fake = {
    orders: {
        create: async (o) => { if (bank.down) throw new Error('down'); const id = `order_${bank.orders.length + 1}`; bank.orders.push({ id, ...o }); return { id, ...o }; },
        fetchPayments: async (id) => { if (bank.down) throw new Error('down'); return { items: Object.values(bank.payments).filter((p) => p.order_id === id) }; }
    },
    payments: {
        fetch: async (id) => { if (bank.down) throw new Error('down'); return bank.payments[id]; },
        capture: async (id) => Object.assign(bank.payments[id], { status: 'captured' })
    }
};
const pay = (orderId, over = {}) => { const id = `pay_${crypto.randomBytes(5).toString('hex')}`; bank.payments[id] = { id, order_id: orderId, amount: 3000000, currency: 'INR', status: 'captured', amount_refunded: 0, ...over }; return id; };

let mongo, app, n = 0;
beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    await mongoose.connect(process.env.MONGODB_URI);
    await Promise.all([Account, Order, Event, Post, Hit].map((m) => m.init()));
    router.useTestRazorpay(fake);
    app = express();
    app.use(cookieParser());
    app.use(express.json({ limit: '10mb' }));
    app.use(API, router);
}, 60000);
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });
beforeEach(async () => { bank.down = false; await Hit.deleteMany({}); });

async function newCustomer() {
    const agent = request.agent(app), email = `buyer${++n}@example.com`;
    expect((await agent.post(`${API}/signup`).send({ name: 'Asha', email, phone: '+91 98765 43210', password: 'long-enough-1' })).status).toBe(201);
    return Object.assign(agent, { email });
}
async function buy(agent) {
    const { body } = await agent.post(`${API}/orders`).send({}), paymentId = pay(body.orderId);
    return agent.post(`${API}/verify`).send({ razorpay_order_id: body.orderId, razorpay_payment_id: paymentId, razorpay_signature: sign(body.orderId, paymentId) });
}
async function withEvent(over = {}) {
    const agent = await newCustomer();
    expect((await buy(agent)).body.paid).toBe(true);
    const made = await agent.post(`${API}/events`).send({ ...event, ...over });
    expect(made.status).toBe(201);
    return { agent, id: made.body.id, info: (await agent.get(`${API}/events/${made.body.id}`)).body };
}
const picture = async (w = 1800, h = 900) => `data:image/jpeg;base64,${(await sharp({ create: { width: w, height: h, channels: 3, background: '#c33' } }).withExif({ IFD0: { Copyright: 'SECRET-PLACE' } }).jpeg().toBuffer()).toString('base64')}`;
const guest = (code, body) => request(app).post(`${API}/guest/${code}`).send({ id: crypto.randomUUID(), device: crypto.randomUUID(), consent: true, ...body });

describe('no payment, no wall', () => {
    test('everything needs a login first', async () => {
        for (const [m, p] of [['get', '/me'], ['post', '/orders'], ['post', '/verify'], ['post', '/events'], ['get', '/events/650000000000000000000000']]) {
            expect((await request(app)[m](API + p).set('Content-Type', 'application/json')).status).toBe(401);
        }
    });
    test('a customer who has not paid cannot create an event', async () => {
        const a = await newCustomer();
        expect((await a.post(`${API}/events`).send(event)).status).toBe(402);
        await a.post(`${API}/orders`).send({}); // starting to pay is not paying
        expect((await a.post(`${API}/events`).send(event)).status).toBe(402);
    });
    test('the price is always 30,000 rupees, whatever the browser sends', async () => {
        const a = await newCustomer();
        const r = await a.post(`${API}/orders`).send({ amount: 100, price: 1, customAmount: 1 });
        expect(r.body.amount).toBe(3000000);
        expect(bank.orders.at(-1)).toMatchObject({ amount: 3000000, currency: 'INR' });
    });
    describe('GST', () => {
        const OURS = '10AAAAA0000A1ZH', BIHAR = '10BBBBB1111B1Z2', MAHARASHTRA = '27CCCCC2222C1Z8'; // made up, with correct check digits
        beforeEach(() => { process.env.COMPANY_GSTIN = OURS; });
        afterEach(() => { process.env.COMPANY_GSTIN = ''; });
        const orderOf = async (id) => (await Order.findOne({ orderId: id }).lean()).tax;

        test('BrandMark’s own number is used when no setting replaces it', async () => {
            delete process.env.COMPANY_GSTIN;
            const a = await newCustomer(), { body } = await a.post(`${API}/orders`).send({ state: '10' });
            expect(body.amount).toBe(3540000);
            expect((await orderOf(body.orderId)).ourGstin).toBe('10AAPCB3379M1ZC');
        });
        test('nothing is added without a valid GST number of our own', async () => {
            const a = await newCustomer();
            for (const bad of ['', 'pending', OURS.slice(0, 14) + (OURS[14] === 'A' ? 'B' : 'A')]) {
                process.env.COMPANY_GSTIN = bad;
                expect((await request(app).get(`${API}/status`)).body).toMatchObject({ price: 30000, gst: 0, total: 30000 });
                const { body } = await a.post(`${API}/orders`).send({ state: '10' });
                expect(body.amount).toBe(3000000);
                expect(await orderOf(body.orderId)).toBeUndefined();
            }
        });
        test('18% is added; Bihar pays CGST and SGST, other states pay IGST', async () => {
            const a = await newCustomer();
            expect((await request(app).get(`${API}/status`)).body).toMatchObject({ price: 30000, gstRate: 18, gst: 5400, total: 35400, ourState: '10' });
            const cases = [
                [{ state: '10', gst: 0, amount: 1 }, { cgst: 270000, sgst: 270000, igst: 0, state: '10', gstin: '' }],
                [{ state: '07' }, { cgst: 0, sgst: 0, igst: 540000, state: '07' }],
                [{ gstin: MAHARASHTRA.toLowerCase(), business: 'Acme', state: '10' }, { igst: 540000, state: '27', gstin: MAHARASHTRA, business: 'Acme' }],
                [{ gstin: BIHAR, business: 'Acme' }, { cgst: 270000, igst: 0, state: '10' }]
            ];
            for (const [body, tax] of cases) {
                const r = await a.post(`${API}/orders`).send(body);
                expect([r.status, r.body.amount, bank.orders.at(-1).amount]).toEqual([201, 3540000, 3540000]);
                expect(await orderOf(r.body.orderId)).toMatchObject({ base: 3000000, gst: 540000, rate: 18, ourGstin: OURS, ...tax });
            }
        });
        test('a state is needed, and a wrong GST number is refused', async () => {
            const a = await newCustomer();
            for (const body of [{}, { state: '99' }, { state: 'constructor' }, { state: { $ne: 1 } }, { gstin: 'ABC', business: 'x' }, { gstin: BIHAR.slice(0, 14) + (BIHAR[14] === 'A' ? 'B' : 'A'), business: 'x' }, { gstin: BIHAR }]) expect((await a.post(`${API}/orders`).send(body)).status).toBe(400);
        });
        test('paying only the price without GST opens nothing; the full amount does, and the receipt shows the split', async () => {
            const a = await newCustomer(), { body } = await a.post(`${API}/orders`).send({ state: '10' });
            const send = (id) => a.post(`${API}/verify`).send({ razorpay_order_id: body.orderId, razorpay_payment_id: id, razorpay_signature: sign(body.orderId, id) });
            expect((await send(pay(body.orderId))).body.paid).toBe(false);
            expect((await send(pay(body.orderId, { amount: 3540000 }))).body.paid).toBe(true);
            const html = taxTable(await Order.findOne({ orderId: body.orderId }));
            for (const t of ['₹30,000', 'CGST 9%', 'SGST 9%', '₹2,700', '₹35,400', OURS, 'Bihar']) expect(html).toContain(t);
        });
        test('an order started before GST was switched on still counts at its own price', async () => {
            process.env.COMPANY_GSTIN = '';
            const a = await newCustomer(), { body } = await a.post(`${API}/orders`).send({}); pay(body.orderId);
            process.env.COMPANY_GSTIN = OURS;
            expect((await a.get(`${API}/me`)).body.unused).toBe(1);
        });
    });

    test('a made-up signature is refused', async () => {
        const a = await newCustomer(), { body } = await a.post(`${API}/orders`).send({}), id = pay(body.orderId);
        for (const s of ['', 'x', 'f'.repeat(64), sign(body.orderId, 'pay_other')]) expect((await a.post(`${API}/verify`).send({ razorpay_order_id: body.orderId, razorpay_payment_id: id, razorpay_signature: s })).status).toBe(400);
        expect(await Order.countDocuments({ orderId: body.orderId, status: 'paid' })).toBe(0);
    });
    test('a failed, short, foreign-currency, refunded or wrong-order payment gives nothing', async () => {
        for (const bad of [{ status: 'failed' }, { amount: 9900 }, { currency: 'USD' }, { amount_refunded: 3000000 }, { order_id: 'order_x' }]) {
            const a = await newCustomer(), { body } = await a.post(`${API}/orders`).send({}), id = pay(body.orderId, bad);
            const r = await a.post(`${API}/verify`).send({ razorpay_order_id: body.orderId, razorpay_payment_id: id, razorpay_signature: sign(body.orderId, id) });
            expect(r.body.paid).toBe(false);
            expect((await a.post(`${API}/events`).send(event)).status).toBe(402);
        }
    });
    test("one customer cannot use another customer's payment", async () => {
        const a = await newCustomer(), b = await newCustomer(), { body } = await a.post(`${API}/orders`).send({}), id = pay(body.orderId);
        expect((await b.post(`${API}/verify`).send({ razorpay_order_id: body.orderId, razorpay_payment_id: id, razorpay_signature: sign(body.orderId, id) })).status).toBe(400);
        expect((await b.get(`${API}/me`)).body.unused).toBe(0);
    });
    test('one payment makes exactly one event, even with five clicks at once', async () => {
        const a = await newCustomer();
        await buy(a);
        const r = await Promise.all(Array.from({ length: 5 }, () => a.post(`${API}/events`).send(event)));
        expect(r.map((x) => x.status).sort()).toEqual([201, 402, 402, 402, 402]);
        expect((await a.get(`${API}/me`)).body).toMatchObject({ unused: 0, events: [expect.objectContaining({ name: event.name })] });
    });
    test('guest, screen and approval links do not exist without an event', async () => {
        expect((await request(app).get(`${API}/guest/abcdefgh`)).status).toBe(404);
        expect((await guest('abcdefgh', { message: 'hi' })).status).toBe(404);
        expect((await request(app).get(`${API}/wall/abcdefgh`)).status).toBe(404);
        expect((await request(app).get(`${API}/mod`)).status).toBe(404);
        expect((await request(app).get(`${API}/mod`).set('x-mod-token', 'guess')).status).toBe(404);
    });
});

describe('payments that finish in an unusual way', () => {
    test('browser closed after paying: the next login finds the payment', async () => {
        const a = await newCustomer(), { body } = await a.post(`${API}/orders`).send({});
        pay(body.orderId);
        expect((await a.get(`${API}/me`)).body.unused).toBe(1);
        expect((await a.post(`${API}/orders`).send({})).body).toEqual({ alreadyPaid: true }); // not charged twice
    });
    test('money only held by the bank is captured', async () => {
        const a = await newCustomer(), { body } = await a.post(`${API}/orders`).send({}), id = pay(body.orderId, { status: 'authorized' });
        expect((await a.post(`${API}/verify`).send({ razorpay_order_id: body.orderId, razorpay_payment_id: id, razorpay_signature: sign(body.orderId, id) })).body.paid).toBe(true);
        expect(bank.payments[id].status).toBe('captured');
    });
    test('Razorpay unreachable: nothing is lost and it is found later', async () => {
        const a = await newCustomer(), { body } = await a.post(`${API}/orders`).send({}), id = pay(body.orderId);
        bank.down = true;
        const r = await a.post(`${API}/verify`).send({ razorpay_order_id: body.orderId, razorpay_payment_id: id, razorpay_signature: sign(body.orderId, id) });
        expect([r.status, r.body.paid]).toEqual([202, false]);
        expect((await a.post(`${API}/orders`).send({})).status).toBe(502);
        bank.down = false;
        expect((await a.get(`${API}/me`)).body.unused).toBe(1);
    });
});

describe('accounts', () => {
    test('bad details, taken email, wrong password and too many tries', async () => {
        const good = { name: 'A', email: 'dup@example.com', phone: '9876543210', password: 'long-enough-1' };
        for (const bad of [{ name: '' }, { email: 'nope' }, { email: { $gt: '' } }, { phone: '12' }, { password: 'short' }]) expect((await request(app).post(`${API}/signup`).send({ ...good, ...bad })).status).toBe(400);
        expect((await request(app).post(`${API}/signup`).send(good)).status).toBe(201);
        expect((await request(app).post(`${API}/signup`).send(good)).status).toBe(409);
        expect((await request(app).post(`${API}/login`).send(good)).status).toBe(200);
        expect((await request(app).post(`${API}/login`).send({ email: { $ne: '' }, password: { $ne: '' } })).status).toBe(401);
        for (let i = 0; i < 8; i++) expect((await request(app).post(`${API}/login`).send({ ...good, password: 'wrong' })).status).toBe(401);
        expect((await request(app).post(`${API}/login`).send(good)).status).toBe(429);
    });
    test('a reset link works once and ends old logins', async () => {
        const a = await newCustomer(), token = router.resetToken(await Account.findOne({ email: a.email }));
        expect((await request(app).post(`${API}/reset`).send({ token, password: 'brand-new-pass' })).status).toBe(200);
        expect((await request(app).post(`${API}/reset`).send({ token, password: 'another-pass-1' })).status).toBe(400);
        expect((await a.get(`${API}/me`)).status).toBe(401);
        expect((await request(app).post(`${API}/login`).send({ email: a.email, password: 'brand-new-pass' })).status).toBe(200);
        expect((await request(app).post(`${API}/forgot`).send({ email: 'nobody@example.com' })).body).toEqual({ ok: true });
    });
    test('form posts from other websites are refused', async () => {
        const a = await newCustomer();
        expect((await a.post(`${API}/orders`).type('form').send({ a: 1 })).status).toBe(415);
    });
    test("customers cannot open or change each other's events", async () => {
        const { id } = await withEvent(), b = await newCustomer();
        expect((await b.get(`${API}/events/${id}`)).status).toBe(404);
        expect((await b.put(`${API}/events/${id}`).send({ name: 'x' })).status).toBe(404);
        expect((await b.get(`${API}/events/${id}/photos`)).status).toBe(404);
    });
});

describe('running an event', () => {
    test('a photo waits for approval, then shows, and can be taken off', async () => {
        const { agent, id, info } = await withEvent();
        expect((await guest(info.code, { name: 'Ravi', message: 'Badhai ho & <3', photo: await picture() })).status).toBe(201);
        const wall = async () => (await request(app).get(`${API}/wall/${info.code}`)).body;
        const before = await wall();
        expect(before.posts).toEqual([]);
        const mod = (await request(app).get(`${API}/mod`).set('x-mod-token', info.modToken)).body, post = mod.posts[0];
        expect(post).toMatchObject({ name: 'Ravi', message: 'Badhai ho & <3', status: 'pending' });
        expect((await request(app).get(post.photo.split('?')[0])).status).toBe(404); // waiting photos stay private
        const img = await request(app).get(post.photo).buffer(true).parse((r, cb) => { const c = []; r.on('data', (d) => c.push(d)); r.on('end', () => cb(null, Buffer.concat(c))); });
        const meta = await sharp(img.body).metadata();
        expect([meta.format, meta.width, meta.height, meta.exif]).toEqual(['webp', 1400, 700, undefined]);
        expect(img.body.includes('SECRET-PLACE')).toBe(false);

        const act = (action) => request(app).post(`${API}/mod/posts`).set('x-mod-token', info.modToken).send({ ids: [post.id], action });
        expect((await act('approve')).body.changed).toBe(1);
        const shown = await wall();
        expect(shown.posts[0]).toMatchObject({ id: post.id, w: 1400, h: 700 });
        expect((await request(app).get(shown.posts[0].photo)).status).toBe(200);
        expect((await request(app).get(`${API}/wall/${info.code}?rev=${shown.rev}`)).body.same).toBe(true);
        expect((await agent.get(`${API}/events/${id}/photos`)).body).toHaveLength(1);
        await act('reject');
        expect((await wall()).posts).toEqual([]);
        expect((await request(app).get(shown.posts[0].photo)).status).toBe(404);
        expect((await act('delete')).body.changed).toBe(1);
    });
    test('guest rules: consent, empty posts, bad files, repeats and speed', async () => {
        const { info } = await withEvent();
        expect((await guest(info.code, { message: 'hi', consent: false })).status).toBe(400);
        expect((await guest(info.code, {})).status).toBe(400);
        expect((await guest(info.code, { photo: 'data:image/jpeg;base64,bm90IGEgcGhvdG8=' })).status).toBe(400);
        expect((await guest(info.code, { id: { $ne: 1 }, message: 'x' })).status).toBe(400);
        const id = crypto.randomUUID();
        await guest(info.code, { id, message: 'once' }); await guest(info.code, { id, message: 'once' });
        expect(await Post.countDocuments({ _id: id })).toBe(1);
        const device = crypto.randomUUID(), r = [];
        for (let i = 0; i < 7; i++) r.push((await guest(info.code, { device, message: `m${i}` })).status);
        expect(r).toEqual([201, 201, 201, 201, 201, 201, 429]);
    });
    test('pausing, editing, logo and a new approval link', async () => {
        const { agent, id, info } = await withEvent();
        await request(app).post(`${API}/mod/open`).set('x-mod-token', info.modToken).send({ open: false });
        expect((await guest(info.code, { message: 'hi' })).status).toBe(403);
        expect((await agent.put(`${API}/events/${id}`).send({ name: 'New name', look: 'navy', open: true })).status).toBe(200);
        expect((await agent.post(`${API}/events/${id}/logo`).send({ image: await picture(300, 300) })).status).toBe(200);
        const g = (await request(app).get(`${API}/guest/${info.code}`)).body;
        expect(g).toMatchObject({ name: 'New name', look: 'navy', open: true });
        expect((await request(app).get(g.logo)).headers['content-type']).toBe('image/webp');
        expect((await agent.get(`${API}/me`)).body.events[0]).toMatchObject({ look: 'navy', logo: false });
        await agent.post(`${API}/events/${id}/new-approve-link`).send({});
        expect((await request(app).get(`${API}/mod`).set('x-mod-token', info.modToken)).status).toBe(404);
    });
    test('one payment cannot be stretched over many events by moving the date', async () => {
        const { agent, id, info } = await withEvent();
        for (const date of [day(-1), day(400), '2026-02-31', 'soon', null]) expect((await agent.put(`${API}/events/${id}`).send({ date })).status).toBe(date === null ? 200 : 400);
        await Event.updateOne({ _id: id }, { date: day(-1) });
        expect((await agent.put(`${API}/events/${id}`).send({ date: day(3) })).status).toBe(400);
        expect((await agent.put(`${API}/events/${id}`).send({ name: 'Still editable' })).status).toBe(200);
        expect((await request(app).get(`${API}/guest/${info.code}`)).body.open).toBe(true);
        await Event.updateOne({ _id: id }, { date: day(-3) });
        expect((await guest(info.code, { message: 'late' })).status).toBe(403);
    });
    test('posts carry an erase date 30 days after the event and MongoDB enforces it', async () => {
        const { agent, id, info } = await withEvent({ date: day(2) });
        await guest(info.code, { message: 'hello' });
        const left = async () => Math.round(((await Post.findOne({ event: id })).expireAt - Date.now()) / 86400000);
        expect(await left()).toBeGreaterThanOrEqual(32);
        await agent.put(`${API}/events/${id}`).send({ date: day(10) });
        expect(await left()).toBeGreaterThanOrEqual(40);
        expect((await Post.collection.indexes()).find((i) => i.key.expireAt)?.expireAfterSeconds).toBe(0);
    });
});
