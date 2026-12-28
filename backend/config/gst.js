// GST on the Live Social Wall, collected under BrandMark's own number. The number is public information, not a secret.
// The COMPANY_GSTIN setting replaces it; setting it to nothing switches GST off.
const BRANDMARK = '10AAPCB3379M1ZC';
const RATE = 18; // percent
const STATES = {
    '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
    10: 'Bihar', 11: 'Sikkim', 12: 'Arunachal Pradesh', 13: 'Nagaland', 14: 'Manipur', 15: 'Mizoram', 16: 'Tripura', 17: 'Meghalaya', 18: 'Assam', 19: 'West Bengal', 20: 'Jharkhand', 21: 'Odisha',
    22: 'Chhattisgarh', 23: 'Madhya Pradesh', 24: 'Gujarat', 26: 'Dadra and Nagar Haveli and Daman and Diu', 27: 'Maharashtra', 29: 'Karnataka', 30: 'Goa', 31: 'Lakshadweep', 32: 'Kerala',
    33: 'Tamil Nadu', 34: 'Puducherry', 35: 'Andaman and Nicobar Islands', 36: 'Telangana', 37: 'Andhra Pradesh', 38: 'Ladakh'
};
const isState = (code) => typeof code === 'string' && Object.prototype.hasOwnProperty.call(STATES, code);

// The 15th character is a check digit, so most typing mistakes are caught.
const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function validGstin(s) {
    if (typeof s !== 'string' || !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s) || !isState(s.slice(0, 2))) return false;
    let sum = 0;
    for (let i = 0; i < 14; i += 1) { const n = ABC.indexOf(s[i]) * (i % 2 ? 2 : 1); sum += Math.floor(n / 36) + (n % 36); }
    return ABC[(36 - (sum % 36)) % 36] === s[14];
}
const ourGstin = () => {
    const s = String(process.env.COMPANY_GSTIN ?? BRANDMARK).trim().toUpperCase();
    if (s && !validGstin(s)) console.error('COMPANY_GSTIN is not a valid GST number, so GST is not being added.');
    return validGstin(s) ? s : '';
};

// All amounts are in paise.
function quote(base) {
    const on = !!ourGstin(), gst = on ? Math.round(base * RATE / 100) : 0;
    return { on, base, rate: on ? RATE : 0, gst, total: base + gst };
}
// Same state as us: half central and half state tax. Any other state: integrated tax.
function split(gst, buyerState) {
    if (buyerState !== ourGstin().slice(0, 2)) return { cgst: 0, sgst: 0, igst: gst };
    const cgst = Math.floor(gst / 2);
    return { cgst, sgst: gst - cgst, igst: 0 };
}
module.exports = { STATES, isState, validGstin, ourGstin, quote, split };
