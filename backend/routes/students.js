const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const lessons = require('../data/courseContent');
const { COURSES, RANK, fail, courseIdOf, cleanEmail, paidOrder } = require('../services/coursePayments');

const secret = () => {
    if (!process.env.JWT_SECRET) throw fail(503, 'Student login is not available right now. Please message us on WhatsApp.');
    return process.env.JWT_SECRET;
};
const generateToken = (student) => jwt.sign({ id: student._id, email: student.email }, secret(), { expiresIn: '30d' });
const account = (student, token) => ({ token, name: student.name, email: student.email, enrolledCourses: student.enrolledCourses });
const hasCourse = (student, courseId) => student.enrolledCourses.some((c) => courseIdOf(c.courseId) === courseId);
const wrap = (fn) => (req, res) => Promise.resolve().then(() => fn(req, res)).catch((error) => {
    if (!error.status) console.error(`Student route error ${req.path}:`, error.message);
    res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Something went wrong. Please try again.' });
});

// These accounts once had passwords printed on the login page and in the public code, so those never work again.
const EXPOSED_ACCOUNTS = ['master@brandmarksolutions.site', 'admin@test.com', 'test@brandmarksolutions.site', 'info.aimservicesprivatelimited@gmail.com', 'contact@brandmarksolutions.site'];
const EXPOSED_PASSWORDS = ['brandmark@2026', 'brandmark2026', '123456'];
const isExposed = (email, password) => EXPOSED_ACCOUNTS.includes(email) && EXPOSED_PASSWORDS.includes(password.toLowerCase());

async function signedIn(req) {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '');
    const key = secret();
    let id;
    try { ({ id } = jwt.verify(token, key, { algorithms: ['HS256'] })); } catch (e) { throw fail(401, 'Please log in again.'); }
    const student = await Student.findById(id);
    if (!student || student.isActive === false) throw fail(401, 'Please log in again.');
    return student;
}

// Adds a paid course, or raises the plan of a course the student already has.
async function addCourse(studentId, paid) {
    const { courseId, courseTitle, tier, paymentId, orderId } = paid;
    const student = await Student.findById(studentId);
    const old = student.enrolledCourses.find((c) => courseIdOf(c.courseId) === courseId);
    if (!old) {
        await Student.updateOne({ _id: studentId, 'enrolledCourses.courseId': { $ne: courseId } }, { $push: { enrolledCourses: { courseId, courseTitle, tier, paymentId, orderId } } });
    } else if (RANK.indexOf(tier) > RANK.indexOf(old.tier)) {
        await Student.updateOne({ _id: studentId, 'enrolledCourses._id': old._id }, { $set: { 'enrolledCourses.$.tier': tier, 'enrolledCourses.$.paymentId': paymentId, 'enrolledCourses.$.orderId': orderId } });
    }
    return Student.findById(studentId);
}

// @route   POST /api/students/register
// @desc    Create the student's account from a paid order, or add the paid course to an existing account
// @access  Needs an order that Razorpay confirms as paid. Course, plan and email come from that order.
router.post('/register', wrap(async (req, res) => {
    const { name, phone, age, orderId } = req.body;
    const password = typeof req.body.password === 'string' ? req.body.password.trim() : '';
    if (typeof name !== 'string' || !name.trim()) throw fail(400, 'Please enter your name.');
    if (password.length < 6) throw fail(400, 'Password must be at least 6 characters');
    secret();
    const paid = await paidOrder(orderId);

    let student = await Student.findOne({ email: paid.email }).select('+password');
    if (!student) {
        try {
            student = await Student.create({
                name: name.trim().slice(0, 100), email: paid.email, phone: typeof phone === 'string' ? phone.slice(0, 30) : undefined, age: Number(age) || undefined, password,
                enrolledCourses: [{ courseId: paid.courseId, courseTitle: paid.courseTitle, tier: paid.tier, paymentId: paid.paymentId, orderId: paid.orderId }]
            });
            return res.status(201).json({ success: true, message: 'Account created successfully!', data: account(student, generateToken(student)) });
        } catch (error) {
            if (error.code !== 11000) throw error; // a double click made the account a moment ago
            student = await Student.findOne({ email: paid.email }).select('+password');
        }
    }
    // Knowing an email address is not enough to get into its account: the old password is still needed.
    const known = await student.comparePassword(password) && !isExposed(paid.email, password);
    const now = await addCourse(student._id, paid);
    if (!known) return res.status(200).json({ success: true, message: 'Your course is added. You already have an account with this email, so please log in with your existing password.', data: { token: null } });
    return res.status(200).json({ success: true, message: 'Enrollment added to your account!', data: account(now, generateToken(now)) });
}));

// @route   POST /api/students/login
// @desc    Login student with email and password
// @access  Public
router.post('/login', wrap(async (req, res) => {
    const email = cleanEmail(req.body.email);
    const password = typeof req.body.password === 'string' ? req.body.password.trim() : '';
    if (!email || !password) throw fail(400, 'Email and password are required');
    const courseId = req.body.courseId ? courseIdOf(req.body.courseId) : null;
    if (req.body.courseId && !courseId) throw fail(400, 'Invalid courseId');

    const student = await Student.findOne({ email }).select('+password');
    if (!student || student.isActive === false || isExposed(email, password) || !(await student.comparePassword(password))) throw fail(401, 'Invalid email or password');
    if (courseId && !hasCourse(student, courseId)) throw fail(403, 'You are not enrolled in this course. Please enroll first.');
    res.status(200).json({ success: true, message: 'Login successful!', data: account(student, generateToken(student)) });
}));

// @route   GET /api/students/me
// @desc    Get logged-in student profile and enrollments
// @access  Private (JWT)
router.get('/me', wrap(async (req, res) => {
    const student = await signedIn(req);
    res.status(200).json({ success: true, data: { name: student.name, email: student.email, enrolledCourses: student.enrolledCourses } });
}));

// @route   GET /api/students/course/:courseId
// @desc    The lessons of a course
// @access  Private (JWT), enrolled students only
router.get('/course/:courseId', wrap(async (req, res) => {
    const student = await signedIn(req), courseId = courseIdOf(req.params.courseId);
    if (!courseId || !hasCourse(student, courseId)) throw fail(403, 'You are not enrolled in this course. Please enroll first.');
    res.set('Cache-Control', 'private, no-store');
    res.status(200).json({ success: true, data: { courseId, title: COURSES[courseId], modules: lessons[courseId] } });
}));

module.exports = router;
