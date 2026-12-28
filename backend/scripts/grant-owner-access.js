#!/usr/bin/env node
/**
 * Provision ONE private owner login across ALL BrandMark courses (/student-login)
 * and the Live Social Wall portal (/live-wall/portal).
 *
 * Usage (interactive hidden password prompt so secrets stay off terminal history):
 *   node backend/scripts/grant-owner-access.js <email> [name] [phone] [liveWallCredits]
 *
 * Example:
 *   node backend/scripts/grant-owner-access.js "founder@yourdomain.com" "Rahul Singh Rajput" "+917091863003" 5
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const readline = require('readline');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { grantOwnerAccess } = require('../services/ownerProvisioning');

const askHidden = (question) => new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.question(question, (answer) => {
        rl.close();
        process.stdout.write('\n');
        resolve(answer.trim());
    });
    rl._writeToOutput = () => {};
});

(async () => {
    const [email, name, phone, creditsArg] = process.argv.slice(2);
    if (!email) {
        console.log('Usage: node backend/scripts/grant-owner-access.js <email> [name] [phone] [liveWallCredits]');
        process.exit(1);
    }

    const password = await askHidden('Enter owner password (8+ chars, hidden while typing): ');
    const confirm = await askHidden('Confirm owner password: ');
    if (password !== confirm) {
        throw new Error('Passwords do not match. Nothing was changed.');
    }

    await connectDB();
    const result = await grantOwnerAccess({
        email,
        password,
        name: name || 'BrandMark Owner',
        phone: phone || '+917091863003',
        compEvents: creditsArg !== undefined ? Number(creditsArg) : 5
    });

    console.log('\nOwner access provisioned successfully:');
    console.log(`- Email: ${result.email}`);
    console.log(`- Courses unlocked (/student-login): ${result.courses.join(', ')}`);
    console.log(`- Live Wall credits (/live-wall/portal): ${result.liveWallUnusedCredits} ready to create events`);

    await mongoose.disconnect();
})().catch((err) => {
    console.error('Error:', err.message);
    process.exit(1);
});
