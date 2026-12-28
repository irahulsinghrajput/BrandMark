const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Student = require('../models/Student');
const { useTestRazorpay } = require('../services/coursePayments');

// Stands in for Razorpay. No test ever talks to the real one.
const bank = { orders: {}, payments: [], down: false };
const up = () => { if (bank.down) throw new Error('down'); };
const fake = {
    orders: {
        create: async (o) => { up(); const id = `order_test${String(Object.keys(bank.orders).length).padStart(6, '0')}`; bank.orders[id] = { id, ...o }; return bank.orders[id]; },
        fetch: async (id) => { up(); if (!bank.orders[id]) throw Object.assign(new Error('no'), { statusCode: 400 }); return bank.orders[id]; },
        fetchPayments: async (id) => { up(); return { items: bank.payments.filter((p) => p.order_id === id) }; }
    },
    payments: { capture: async (id) => Object.assign(bank.payments.find((p) => p.id === id), { status: 'captured' }) }
};
const pay = (id, over = {}) => bank.payments.push({ id: `pay_${bank.payments.length}`, order_id: id, amount: bank.orders[id].amount, currency: 'INR', status: 'captured', amount_refunded: 0, ...over });

let mongo, app, n = 0;
beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    await Student.init();
    useTestRazorpay(fake);
    app = express();
    app.use(express.json());
    app.use('/api/courses', require('../routes/courses'));
    app.use('/api/students', require('../routes/students'));
}, 60000);
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });
beforeEach(() => { bank.down = false; });

const post = (url, body) => request(app).post(url).send(body);
const order = async (over = {}, course = 'digital-marketing') => (await post(`/api/courses/${course}/order`, { email: `s${++n}@example.com`, tier: 'self-paced', ...over }));
const register = (orderId, over = {}) => post('/api/students/register', { name: 'Ravi', password: 'my-pass-1', orderId, courseId: 'digital-marketing', ...over });
const lessons = (token, course = 'digital-marketing') => request(app).get(`/api/students/course/${course}`).set('Authorization', `Bearer ${token}`);
const newStudent = async (email, password = 'my-pass-1') => { const { body } = await order({ email }); pay(body.data.orderId); return register(body.data.orderId, { password }); };

test('the server sets every price and ignores an amount from the browser', async () => {
    for (const [tier, amount] of [['self-paced', 9900], ['pro', 99900], ['mentorship', 499900]]) {
        const r = await order({ tier, customAmount: 1, amount: 100 });
        expect([r.status, r.body.data.amount, bank.orders[r.body.data.orderId].amount]).toEqual([201, amount, amount]);
    }
    for (const tier of [undefined, 'free', 'constructor', '__proto__', { $ne: 1 }]) expect((await order({ tier })).status).toBe(400);
    expect((await order({}, 'constructor')).status).toBe(400);
    expect((await order({ email: { $ne: 1 } })).status).toBe(400);
});

test('no account without a payment', async () => {
    const before = await Student.countDocuments();
    const { orderId } = (await order()).body.data;
    for (const id of [undefined, '', 'order_demo_123', 'order_doesnotexist', { $ne: 1 }, ['order_test000000'], orderId]) expect((await register(id, { email: 'x@example.com', paymentId: 'pay_fake' })).status).toBe(402);
    expect((await post('/api/courses/payment/verify', { razorpay_order_id: orderId })).status).toBe(402);
    expect(await Student.countDocuments()).toBe(before);
});

test('failed, short, refunded and foreign payments do not count', async () => {
    for (const over of [{ status: 'failed' }, { status: 'refunded' }, { amount: 100 }, { currency: 'USD' }, { amount_refunded: 9900 }]) {
        const { orderId } = (await order()).body.data; pay(orderId, over);
        expect((await register(orderId)).status).toBe(402);
    }
    bank.orders.order_wallwall1 = { id: 'order_wallwall1', amount: 3000000, currency: 'INR', notes: { product: 'Live Social Wall', email: 'w@example.com' } }; pay('order_wallwall1');
    expect((await register('order_wallwall1')).status).toBe(402);
    bank.orders.order_cheap001 = { id: 'order_cheap001', amount: 100, currency: 'INR', notes: { courseId: 'digital-marketing', email: 'c@example.com', tier: 'self-paced' } }; pay('order_cheap001');
    expect((await register('order_cheap001')).status).toBe(402);
});

test('a paid order opens exactly the course, plan and email that were paid for', async () => {
    const { orderId } = (await order({ email: 'Paid@Example.com', tier: 'pro' })).body.data; pay(orderId, { status: 'authorized' });
    expect((await post('/api/courses/payment/verify', { razorpay_order_id: orderId })).body.data).toMatchObject({ courseId: 'digital-marketing', tier: 'pro' });
    const r = await register(orderId, { email: 'other@example.com', courseId: 'full-stack-dev', tier: 'mentorship' });
    expect(r.status).toBe(201);
    expect(r.body.data.email).toBe('paid@example.com');
    expect(r.body.data.enrolledCourses).toEqual([expect.objectContaining({ courseId: 'digital-marketing', tier: 'pro', orderId })]);
    const ok = await lessons(r.body.data.token);
    expect([ok.status, ok.body.data.modules.length, ok.headers['cache-control']]).toEqual([200, 15, 'private, no-store']);
    expect((await lessons(r.body.data.token, 'full-stack-dev')).status).toBe(403);
});

test('lessons need a real login', async () => {
    const s = await Student.findOne();
    for (const t of ['', 'x', jwt.sign({ id: s._id }, 'brandmark_super_secret_jwt_key_min_32_characters_long'), jwt.sign({ id: s._id }, null, { algorithm: 'none' }), jwt.sign({ id: new mongoose.Types.ObjectId() }, process.env.JWT_SECRET)]) expect((await lessons(t)).status).toBe(401);
});

test('paying with someone else’s email never opens their account', async () => {
    await newStudent('victim@example.com', 'victims-pass');
    const { orderId } = (await order({ email: 'victim@example.com' }, 'full-stack-dev')).body.data; pay(orderId);
    const r = await register(orderId, { password: 'attacker-pass' });
    expect([r.status, r.body.data.token, r.body.data.email]).toEqual([200, null, undefined]);
    expect((await post('/api/students/login', { email: 'victim@example.com', password: 'attacker-pass' })).status).toBe(401);
    const own = await post('/api/students/login', { email: 'victim@example.com', password: 'victims-pass', courseId: 'full-stack-dev' });
    expect(own.status).toBe(200);
    expect(own.body.data.enrolledCourses).toHaveLength(2);
});

test('the same order twice, or a double click, gives one account and one enrolment', async () => {
    const { orderId } = (await order({ email: 'twice@example.com' })).body.data; pay(orderId);
    const all = await Promise.all([1, 2, 3, 4].map(() => register(orderId)));
    expect(all.every((r) => r.status < 300 && r.body.data.token)).toBe(true);
    const found = await Student.find({ email: 'twice@example.com' });
    expect(found).toHaveLength(1);
    expect(found[0].enrolledCourses).toHaveLength(1);
});

test('a later payment can raise the plan but never lower it', async () => {
    await newStudent('up@example.com');
    for (const [tier, now] of [['pro', 'pro'], ['self-paced', 'pro']]) {
        const { orderId } = (await order({ email: 'up@example.com', tier })).body.data; pay(orderId);
        expect((await register(orderId)).body.data.enrolledCourses.map((c) => c.tier)).toEqual([now]);
    }
});

test('students from before this change keep their course, including old course ids', async () => {
    await Student.create({ name: 'Old', email: 'old@example.com', password: 'old-pass-1', enrolledCourses: [{ courseId: 'fullstack-mern-001' }] });
    const r = await post('/api/students/login', { email: 'OLD@example.com ', password: 'old-pass-1', courseId: 'full-stack-dev' });
    expect(r.status).toBe(200);
    expect((await lessons(r.body.data.token, 'full-stack-dev')).status).toBe(200);
    expect((await post('/api/students/login', { email: 'old@example.com', password: 'old-pass-1', courseId: 'digital-marketing' })).status).toBe(403);
});

test('the published master passwords no longer work, even where they are the saved password', async () => {
    await Student.create({ name: 'Master', email: 'master@brandmarksolutions.site', password: 'BrandMark@2026', enrolledCourses: [{ courseId: 'digital-marketing' }] });
    for (const password of ['BrandMark@2026', 'brandmark2026', '123456']) expect((await post('/api/students/login', { email: 'master@brandmarksolutions.site', password })).status).toBe(401);
    const s = await Student.findOne({ email: 'master@brandmarksolutions.site' }); s.password = 'a-new-private-one'; await s.save();
    expect((await post('/api/students/login', { email: 'master@brandmarksolutions.site', password: 'a-new-private-one' })).status).toBe(200);
});

test('when Razorpay cannot be reached the buyer is told to retry, not to pay again', async () => {
    const { orderId } = (await order()).body.data; pay(orderId); bank.down = true;
    const r = await register(orderId);
    expect([r.status, /not need to pay again/.test(r.body.message)]).toEqual([503, true]);
    bank.down = false;
    expect((await register(orderId)).status).toBe(201);
});
