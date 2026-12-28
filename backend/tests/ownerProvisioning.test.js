const express = require('express');
const cookieParser = require('cookie-parser');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Student = require('../models/Student');
const { Account, Order, Event, Post, Hit } = require('../models/LiveWall');
const { grantOwnerAccess } = require('../services/ownerProvisioning');
const studentsRouter = require('../routes/students');
const livewallRouter = require('../routes/livewall');

let mongo;
let app;

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-owner-provisioning-secret-32chars';
    await mongoose.connect(mongo.getUri());
    await Promise.all([Student, Account, Order, Event, Post, Hit].map((m) => m.init()));
    app = express();
    app.use(cookieParser());
    app.use(express.json());
    app.use('/api/students', studentsRouter);
    app.use('/api/live-wall', livewallRouter);
}, 60000);

afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
});

describe('Unified owner access provisioning', () => {
    test('rejects exposed/blocked accounts and weak passwords', async () => {
        await expect(grantOwnerAccess({
            email: 'master@brandmarksolutions.site',
            password: 'StrongPrivatePassword1!'
        })).rejects.toThrow(/blocked/i);

        await expect(grantOwnerAccess({
            email: 'owner.private@example.com',
            password: 'short'
        })).rejects.toThrow(/10 characters/i);

        await expect(grantOwnerAccess({
            email: 'owner.private@example.com',
            password: 'brandmark@2026'
        })).rejects.toThrow(/blocked/i);
    });

    test('grants full login to every course AND Live Wall event creation with one private account', async () => {
        const email = 'founder.private@example.com';
        const password = 'OwnerSecret#Password99';

        const provisioned = await grantOwnerAccess({
            email,
            password,
            name: 'Founder Owner',
            phone: '+917091863003',
            compEvents: 2
        });

        expect(provisioned.courses).toEqual(expect.arrayContaining(['digital-marketing', 'full-stack-dev']));
        expect(provisioned.liveWallUnusedCredits).toBe(2);

        // 1. Verify Student Login & full access to BOTH courses
        for (const courseId of provisioned.courses) {
            const loginRes = await request(app)
                .post('/api/students/login')
                .send({ email, password, courseId });

            expect(loginRes.status).toBe(200);
            expect(loginRes.body.data.token).toBeTruthy();

            const courseRes = await request(app)
                .get(`/api/students/course/${courseId}`)
                .set('Authorization', `Bearer ${loginRes.body.data.token}`);

            expect(courseRes.status).toBe(200);
            expect(courseRes.body.data.modules.length).toBeGreaterThan(0);
        }

        // 2. Verify Live Wall Portal Login & complimentary event creation
        const agent = request.agent(app);
        const lwLogin = await agent
            .post('/api/live-wall/login')
            .send({ email, password });

        expect(lwLogin.status).toBe(200);

        const meRes = await agent.get('/api/live-wall/me');
        expect(meRes.status).toBe(200);
        expect(meRes.body.unused).toBe(2);

        const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        const createRes = await agent
            .post('/api/live-wall/events')
            .send({ name: 'BrandMark Internal Showcase', date: today, look: 'orange' });

        expect(createRes.status).toBe(201);
        expect(createRes.body.id).toBeTruthy();

        const meAfter = await agent.get('/api/live-wall/me');
        expect(meAfter.body.unused).toBe(1);
        expect(meAfter.body.events).toHaveLength(1);
    });
});
