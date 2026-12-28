const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const { Account, Order } = require('../models/LiveWall');
const { COURSES, RANK } = require('./coursePayments');

const EXPOSED_ACCOUNTS = [
    'master@brandmarksolutions.site',
    'admin@test.com',
    'test@brandmarksolutions.site',
    'info.aimservicesprivatelimited@gmail.com',
    'contact@brandmarksolutions.site'
];
const EXPOSED_PASSWORDS = ['brandmark@2026', 'brandmark2026', '123456'];

/**
 * Provision or update a single private owner credential across ALL Academy courses
 * and the Live Event Wall customer portal (using complimentary Order credits so
 * public payment invariants remain intact).
 */
async function grantOwnerAccess({
    email,
    password,
    name = 'BrandMark Owner',
    phone = '+917091863003',
    compEvents = 5
}) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '').trim();
    const cleanName = String(name || 'BrandMark Owner').trim().slice(0, 80);
    const cleanPhone = String(phone || '+917091863003').replace(/[\s()-]/g, '').slice(0, 20);
    const targetCompCredits = Math.max(0, Math.min(Number(compEvents) || 0, 50));

    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(cleanEmail)) {
        throw new Error('Please provide a valid email address.');
    }
    if (EXPOSED_ACCOUNTS.includes(cleanEmail)) {
        throw new Error(`Email "${cleanEmail}" is permanently blocked for security. Use a private email address.`);
    }
    if (cleanPassword.length < 10) {
        throw new Error('Owner password must be at least 10 characters long.');
    }
    if (/[<>]/.test(cleanPassword)) {
        throw new Error('Owner password must not contain < or >.');
    }
    if (EXPOSED_PASSWORDS.includes(cleanPassword.toLowerCase())) {
        throw new Error('That password is on the blocked list. Choose a private, unique password.');
    }
    if (!/^\+?\d{10,14}$/.test(cleanPhone)) {
        throw new Error('Please provide a valid 10-to-14 digit phone number for the Live Wall account.');
    }

    const topTier = RANK[RANK.length - 1] || 'mentorship';
    const courseEntries = Object.entries(COURSES);

    // 1. Provision Student account with all courses at highest tier
    let student = await Student.findOne({ email: cleanEmail }).select('+password');
    if (!student) {
        student = new Student({
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            password: cleanPassword,
            isActive: true,
            enrolledCourses: courseEntries.map(([courseId, courseTitle]) => ({
                courseId,
                courseTitle,
                tier: topTier,
                paymentId: `owner_comp_${crypto.randomBytes(6).toString('hex')}`,
                orderId: `owner_order_${crypto.randomBytes(6).toString('hex')}`,
                enrolledAt: new Date()
            }))
        });
    } else {
        student.name = cleanName;
        student.phone = cleanPhone;
        student.isActive = true;
        student.password = cleanPassword;
        for (const [courseId, courseTitle] of courseEntries) {
            const existing = student.enrolledCourses.find((c) => c.courseId === courseId);
            if (!existing) {
                student.enrolledCourses.push({
                    courseId,
                    courseTitle,
                    tier: topTier,
                    paymentId: `owner_comp_${crypto.randomBytes(6).toString('hex')}`,
                    orderId: `owner_order_${crypto.randomBytes(6).toString('hex')}`,
                    enrolledAt: new Date()
                });
            } else {
                existing.tier = topTier;
                existing.courseTitle = courseTitle;
            }
        }
    }
    await student.save();

    // 2. Provision Live Wall portal account + complimentary event credits
    const passwordHash = await bcrypt.hash(cleanPassword, 10);
    let lwAccount = await Account.findOne({ email: cleanEmail });
    if (!lwAccount) {
        lwAccount = await Account.create({
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            passwordHash
        });
    } else {
        lwAccount.name = cleanName;
        lwAccount.phone = cleanPhone;
        lwAccount.passwordHash = passwordHash;
        await lwAccount.save();
    }

    const existingUnused = await Order.countDocuments({
        account: lwAccount._id,
        status: 'paid',
        event: null
    });
    const creditsToAdd = Math.max(0, targetCompCredits - existingUnused);
    for (let i = 0; i < creditsToAdd; i += 1) {
        await Order.create({
            account: lwAccount._id,
            orderId: `owner_lw_${crypto.randomBytes(8).toString('hex')}`,
            amount: 0,
            status: 'paid',
            paymentId: `owner_comp_${crypto.randomBytes(6).toString('hex')}`,
            paidAt: new Date(),
            event: null
        });
    }

    const totalUnusedLiveWallCredits = await Order.countDocuments({
        account: lwAccount._id,
        status: 'paid',
        event: null
    });

    return {
        email: cleanEmail,
        courses: courseEntries.map(([id]) => id),
        liveWallUnusedCredits: totalUnusedLiveWallCredits,
        creditsAdded: creditsToAdd
    };
}

module.exports = { grantOwnerAccess, EXPOSED_ACCOUNTS, EXPOSED_PASSWORDS };
