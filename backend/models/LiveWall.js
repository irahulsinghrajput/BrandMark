// Live Social Wall sold on the website: one paid order opens one event.
const mongoose = require('mongoose');
const { Schema } = mongoose;

const Account = mongoose.model('LiveWallAccount', new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    passwordHash: { type: String, required: true }
}, { timestamps: true }));

const Order = mongoose.model('LiveWallOrder', new Schema({
    account: { type: Schema.Types.ObjectId, required: true, index: true },
    orderId: { type: String, required: true, unique: true }, // Razorpay's order id
    amount: { type: Number, required: true }, // paise, GST included
    tax: { type: new Schema({ base: Number, rate: Number, gst: Number, cgst: Number, sgst: Number, igst: Number, state: String, gstin: String, business: String, ourGstin: String }, { _id: false }), default: undefined }, // for the tax invoice
    status: { type: String, enum: ['created', 'paid'], default: 'created' },
    paymentId: String,
    paidAt: Date,
    event: { type: Schema.Types.ObjectId, default: null } // the event this payment was used for
}, { timestamps: true }));

const Event = mongoose.model('LiveWallEvent', new Schema({
    account: { type: Schema.Types.ObjectId, required: true, index: true },
    order: { type: Schema.Types.ObjectId, required: true, unique: true }, // no event can exist without its own payment
    code: { type: String, required: true, unique: true },
    modToken: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    subtitle: { type: String, default: '' },
    prompt: { type: String, default: '' },
    ticker: { type: String, default: '' },
    look: { type: String, default: 'orange' },
    date: { type: String, required: true }, // YYYY-MM-DD, India time
    open: { type: Boolean, default: true },
    logo: Buffer,
    rev: { type: Number, default: 1 }
}, { timestamps: true }));

const postSchema = new Schema({
    _id: String,
    event: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, default: '' },
    message: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    flagged: { type: Boolean, default: false },
    photo: Buffer,
    thumb: Buffer,
    w: Number,
    h: Number,
    device: String,
    ip: String,
    decidedAt: Date,
    expireAt: { type: Date, required: true }
}, { timestamps: true });
postSchema.index({ event: 1, status: 1, decidedAt: -1 });
postSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 }); // MongoDB erases guests' posts by itself after this date
const Post = mongoose.model('LiveWallPost', postSchema);

// Counts wrong passwords and similar, so limits hold across serverless instances.
const hitSchema = new Schema({ key: { type: String, index: true }, at: { type: Date, default: Date.now, expires: 3600 } });
const Hit = mongoose.model('LiveWallHit', hitSchema);

module.exports = { Account, Order, Event, Post, Hit };
