/**
 * Give a student account a new password. Run it yourself, so nobody else sees the password:
 *   node backend/scripts/set-student-password.js student@example.com
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const readline = require('readline');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Student = require('../models/Student');

const ask = (question) => new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.question(question, (answer) => { rl.close(); process.stdout.write('\n'); resolve(answer.trim()); });
    rl._writeToOutput = () => {}; // keep the typed password off the screen
});

(async () => {
    const email = String(process.argv[2] || '').trim().toLowerCase();
    if (!email) throw new Error('Add the email address: node backend/scripts/set-student-password.js student@example.com');
    await connectDB();
    const student = await Student.findOne({ email });
    if (!student) throw new Error(`No student account uses ${email}`);
    const password = await ask('New password (at least 10 characters, it stays hidden while you type): ');
    if (password.length < 10) throw new Error('That is shorter than 10 characters. Nothing was changed.');
    if (/[<>]/.test(password)) throw new Error('Please leave out < and >. Nothing was changed.'); // the website's input filter alters these
    if (password !== await ask('Type it once more: ')) throw new Error('The two did not match. Nothing was changed.');
    student.password = password;
    await student.save();
    console.log(`Done. ${email} now has the new password.`);
    await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
