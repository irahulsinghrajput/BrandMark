// A short safety net, not a full filter: matching posts always wait for a person, so this only marks them for a closer look.
const LIST = `fuck fucker fucking shit bitch bastard asshole dick pussy cunt slut whore porn sex nude rape
chutiya chutiye madarchod behenchod bhenchod bhosdike bhosdi gandu gaand randi lund lauda harami haramkhor kamina kutta kutte saala mc bc
चूतिया मादरचोद बहनचोद भोसड़ी गांडू रंडी लंड हरामी कमीना कुत्ता साला`.split(/\s+/);
const words = new Set(LIST.map(w => w.normalize('NFC')));
const hasBlockedWord = text =>
    text.normalize('NFC').toLowerCase().replace(/(.)\1{2,}/gu, '$1').split(/[^\p{L}\p{M}\p{N}]+/u).some(w => words.has(w));
const hasLink = text => /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|in|net|org|xyz|site|link|me)\b/i.test(text);
module.exports = { hasBlockedWord, hasLink };
