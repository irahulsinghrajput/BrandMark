// Emails for Live Social Wall customers. These never throw: a mail problem must not undo a payment.
const { STATES } = require('../config/gst');
const { createClientTransporter, createInternalTransporter } = require('../config/email');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const box = (title, body) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#2E2E2E">
<div style="background:#0B2C4D;color:#fff;padding:20px 24px;font-size:20px;font-weight:bold">BrandMark Live Social Wall</div>
<div style="padding:24px;border:1px solid #E0E0E0;border-top:0"><h2 style="color:#0B2C4D;margin-top:0">${title}</h2>${body}</div></div>`;
const button = (url, label) => `<p style="margin:24px 0"><a href="${esc(url)}" style="background:#0B2C4D;color:#fff;padding:14px 22px;text-decoration:none;border-radius:8px;font-weight:bold">${label}</a></p>`;

async function send(make, message) {
    if (process.env.NODE_ENV === 'test' || !process.env.EMAIL_USER) return false;
    try {
        // Serverless functions must answer in time, so a slow mail server is not waited for.
        await Promise.race([make().sendMail(message), new Promise((_, no) => { setTimeout(() => no(new Error('mail server took too long')), 6000); })]);
        return true;
    } catch (e) { console.error('live wall email:', e.message); return false; }
}
const from = () => process.env.CLIENT_EMAIL_USER || process.env.EMAIL_USER;

const rupees = (paise) => `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
function taxTable({ tax, amount }) {
    if (!tax) return '';
    const rows = [['Live Social Wall, one event', tax.base], ...(tax.igst ? [[`IGST ${tax.rate}%`, tax.igst]] : [[`CGST ${tax.rate / 2}%`, tax.cgst], [`SGST ${tax.rate / 2}%`, tax.sgst]]), ['Total paid', amount]];
    return `<table style="width:100%;border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:8px 0;border-bottom:1px solid #E0E0E0">${k}</td><td style="padding:8px 0;border-bottom:1px solid #E0E0E0;text-align:right"><b>${rupees(v)}</b></td></tr>`).join('')}</table>`
        + `<p>BrandMark GSTIN: ${esc(tax.ourGstin)}<br>Place of supply: ${esc(STATES[tax.state])}${tax.gstin ? `<br>Your business: ${esc(tax.business)}, GSTIN ${esc(tax.gstin)}` : ''}</p>`;
}

async function sendLiveWallReceipt({ account, order, portalUrl }) {
    const amount = rupees(order.amount), tax = taxTable(order);
    await Promise.all([
        send(createClientTransporter, {
            from: from(), to: account.email, subject: 'Your Live Social Wall is ready to set up',
            html: box(`Thank you, ${esc(account.name)}`, `<p>We received ${amount}. Payment number: ${esc(order.paymentId)}.</p>${tax}<p>Open your portal, log in with this email address and the password you chose, and create your event.</p>${button(portalUrl, 'Open my portal')}<p>Need help? WhatsApp us on +91 7091863003.</p>`)
        }),
        send(createInternalTransporter, {
            from: process.env.EMAIL_USER, to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER, subject: `Live Social Wall sold: ${amount}`,
            html: box('New sale', `<p>${esc(account.name)}<br>${esc(account.email)}<br>${esc(account.phone)}</p><p>${amount}, payment ${esc(order.paymentId)}</p>${tax && `${tax}<p><b>Please send this customer a GST tax invoice.</b></p>`}`)
        })
    ]);
}
const sendLiveWallReset = ({ account, url }) => send(createClientTransporter, {
    from: from(), to: account.email, subject: 'Choose a new password for your Live Social Wall',
    html: box('Choose a new password', `<p>This link works for one hour. If you did not ask for it, you can ignore this email.</p>${button(url, 'Choose a new password')}`)
});

module.exports = { sendLiveWallReceipt, sendLiveWallReset, taxTable };
