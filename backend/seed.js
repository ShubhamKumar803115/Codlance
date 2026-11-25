// npm run seed : loads 58 problems (with test cases), an admin, a demo user and sample contests. Safe to re-run.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Problem, Contest } = require('./models');
const problems = require('./data/problems.json');

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  for (const p of problems) await Problem.updateOne({ slug: p.slug }, p, { upsert: true });
  console.log(`Problems: ${problems.length}`);

  await User.deleteMany({ username: null });
  const mk = async (name, email, password, role) => {
  if (await User.findOne({ email })) return console.log(`Exists: ${email}`);
  await User.create({ name, username: email.split('@')[0], email, role, passwordHash: await bcrypt.hash(password, 12) });
  console.log(`Created ${role}: ${email}`);
};
  await mk('Admin', process.env.ADMIN_EMAIL || 'admin@codlance.dev', process.env.ADMIN_PASSWORD || 'admin123', 'admin');
  await mk('Alex', 'user@codlance.dev', 'user123', 'user');

  if (!(await Contest.countDocuments())) {
    const admin = await User.findOne({ role: 'admin' });
    const ids = async (titles) => (await Problem.find({ title: { $in: titles } }).select('_id')).map((p) => p._id);
    const h = 3600e3, now = Date.now();
    const mkc = async (name, category, description, startOffset, lengthH, durationMin, titles) =>
      Contest.create({
        name, category, description, status: 'published', durationMin, createdBy: admin._id, problems: await ids(titles),
        startTime: new Date(now + startOffset), endTime: new Date(now + startOffset + lengthH * h),
        registrationDeadline: new Date(now + startOffset),
      });
    await mkc('Beginner Cup', 'Beginner', 'Warm-up contest: arrays, strings and math.', 2 * h, 2, 45, ['Sum of Array', 'Reverse String', 'Is Prime', 'Even or Odd', 'Factorial']);
    await mkc('Weekly Challenge #1', 'Weekly Challenge', 'Four problems from Easy to Hard.', 48 * h, 3, 90, ['Two Sum', 'Binary Search Index', 'Valid Parentheses', 'Dijkstra Shortest Path']);
    await mkc('Tree Masters', 'Advanced', 'Everything about trees.', 72 * h, 3, 120, ['Path Sum', 'Tree Height', 'Level Order Traversal', 'Validate BST', 'Diameter of Binary Tree']);
    await mkc('Spring Warm-up (finished)', 'Intermediate', 'A past contest.', -48 * h, 1, 30, ['Even or Odd', 'Maximum Element']);
    console.log('Created 4 sample contests');
  }
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
