// Course prices and proof of payment. Razorpay itself is the record of who paid for what:
// the order's notes are written by this server, so the browser can never change the price, course or email.
const PRICES = { 'self-paced': 9900, pro: 99900, mentorship: 499900 }; // paise
const COURSES = {
    'digital-marketing': 'Digital Marketing Mastery with Gen AI',
    'full-stack-dev': 'Full Stack Web Development — MERN + GenAI'
};
const OLD_IDS = { 'digital-marketing-001': 'digital-marketing', 'fullstack-mern-001': 'full-stack-dev', 'full-stack': 'full-stack-dev' };
const RANK = Object.keys(PRICES);

const fail = (status, message) => Object.assign(new Error(message), { status });
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// Returns the current id of a course, or null when there is no such course.
const courseIdOf = (id) => {
    const s = String(id || '');
    const now = has(OLD_IDS, s) ? OLD_IDS[s] : s;
    return has(COURSES, now) ? now : null;
};
const cleanEmail = (v) => (typeof v === 'string' ? v : '').trim().toLowerCase();
const validEmail = (e) => e.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

let testClient = null;
function razorpay() {
    if (testClient) return testClient;
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw fail(503, 'Online payment is not available right now. Please message us on WhatsApp.');
    const Razorpay = require('razorpay');
    return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}

async function createOrder({ courseId, tier, email, name, phone }) {
    const id = courseIdOf(courseId), to = cleanEmail(email);
    if (!id) throw fail(400, 'Invalid course ID');
    if (!has(PRICES, String(tier))) throw fail(400, 'Please choose a plan.');
    if (!validEmail(to)) throw fail(400, 'Please enter a valid email address');
    const note = (v) => (typeof v === 'string' ? v : '').trim().slice(0, 100);
    const order = await razorpay().orders.create({
        amount: PRICES[tier], currency: 'INR', receipt: `course_${Date.now()}`,
        notes: { courseId: id, tier, email: to, courseTitle: COURSES[id], name: note(name), phone: note(phone) }
    });
    return { orderId: order.id, amount: PRICES[tier], currency: 'INR', courseTitle: COURSES[id], tier, keyId: process.env.RAZORPAY_KEY_ID };
}

// Throws unless Razorpay says this order was for a course and its full price has been received.
async function paidOrder(orderId) {
    if (typeof orderId !== 'string' || !/^order_[A-Za-z0-9]{6,40}$/.test(orderId)) throw fail(402, 'Payment is needed before an account can be created.');
    let order, items;
    try {
        [order, { items = [] }] = await Promise.all([razorpay().orders.fetch(orderId), razorpay().orders.fetchPayments(orderId)]);
    } catch (e) {
        if (e.statusCode === 400) throw fail(402, 'We could not find this payment. If money was taken, please message us on WhatsApp.');
        throw e.status ? e : fail(503, 'We could not reach Razorpay to confirm your payment. Please try again in a minute. You will not need to pay again.');
    }
    const notes = (order && order.notes) || {};
    const courseId = courseIdOf(notes.courseId), tier = has(PRICES, String(notes.tier)) ? notes.tier : 'self-paced', email = cleanEmail(notes.email);
    if (!courseId || !validEmail(email) || order.currency !== 'INR' || order.amount < PRICES[tier]) throw fail(402, 'This payment does not match a course. Please message us on WhatsApp.');
    let payment = items.find((p) => ['captured', 'authorized'].includes(p.status) && p.amount === order.amount && p.currency === 'INR' && !p.amount_refunded);
    if (payment && payment.status === 'authorized') {
        try { payment = await razorpay().payments.capture(payment.id, order.amount, 'INR'); } catch (e) { payment = null; }
    }
    if (!payment || payment.status !== 'captured') throw fail(402, 'Your payment is not confirmed yet. If money was taken, wait a minute and check again.');
    return { orderId, paymentId: payment.id, courseId, courseTitle: COURSES[courseId], tier, email };
}

module.exports = {
    PRICES, COURSES, RANK, fail, courseIdOf, cleanEmail, createOrder, paidOrder,
    useTestRazorpay: (client) => { if (process.env.NODE_ENV === 'production') throw new Error('not in production'); testClient = client; }
};
