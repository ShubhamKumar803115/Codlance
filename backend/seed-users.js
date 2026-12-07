// Safe additive seed: adds 12 users and accepted submissions so they appear on the leaderboard.
// Does NOT delete, modify, or overwrite any existing users, problems, contests, or submissions.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Problem, Submission } = require('./models');

const DUMMY_USERS = [
  { name: 'Aarav_Sharma', email: 'aarav@codlance.dev', password: 'Password@123', solvedCount: 14 },
  { name: 'Priya_Verma', email: 'priya@codlance.dev', password: 'Password@123', solvedCount: 12 },
  { name: 'Rohan_Gupta', email: 'rohan@codlance.dev', password: 'Password@123', solvedCount: 10 },
  { name: 'Ananya_Singh', email: 'ananya@codlance.dev', password: 'Password@123', solvedCount: 9 },
  { name: 'Vikram_Rao', email: 'vikram@codlance.dev', password: 'Password@123', solvedCount: 8 },
  { name: 'Sneha_Patel', email: 'sneha@codlance.dev', password: 'Password@123', solvedCount: 7 },
  { name: 'Kabir_Mehta', email: 'kabir@codlance.dev', password: 'Password@123', solvedCount: 6 },
  { name: 'Neha_Kaur', email: 'neha@codlance.dev', password: 'Password@123', solvedCount: 5 },
  { name: 'Aditya_Joshi', email: 'aditya@codlance.dev', password: 'Password@123', solvedCount: 4 },
  { name: 'Kavya_Nair', email: 'kavya@codlance.dev', password: 'Password@123', solvedCount: 3 },
  { name: 'Dev_Malhotra', email: 'dev@codlance.dev', password: 'Password@123', solvedCount: 2 },
  { name: 'Ishaan_Kapoor', email: 'ishaan@codlance.dev', password: 'Password@123', solvedCount: 1 },
];

const LANGUAGES = ['C++', 'Python', 'Java', 'JavaScript', 'C'];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB (read/insert only — existing data untouched)');

  const existingProblems = await Problem.find().select('_id points').lean();
  if (!existingProblems.length) {
    console.log('No problems found in DB. Users will be created without leaderboard submissions.');
  }

  for (let uIdx = 0; uIdx < DUMMY_USERS.length; uIdx++) {
    const item = DUMMY_USERS[uIdx];
    let user = await User.findOne({ email: item.email.toLowerCase() });

    if (user) {
      console.log(`Skipped existing user: ${item.email}`);
    } else {
      const passwordHash = await bcrypt.hash(item.password, 12);
      user = await User.create({
        name: item.name,
        email: item.email,
        passwordHash,
        role: 'user',
      });
      console.log(`Created user: ${item.name} (${item.email})`);
    }

    // Add Accepted submissions on existing problems so they rank on /leaderboard
    const toSolve = existingProblems.slice(0, Math.min(item.solvedCount, existingProblems.length));
    for (let pIdx = 0; pIdx < toSolve.length; pIdx++) {
      const prob = toSolve[pIdx];
      const alreadySolved = await Submission.exists({
        user: user._id,
        problem: prob._id,
        verdict: 'Accepted',
      });

      if (!alreadySolved) {
        await Submission.create({
          user: user._id,
          problem: prob._id,
          language: LANGUAGES[(uIdx + pIdx) % LANGUAGES.length],
          code: '// Seeded accepted solution',
          verdict: 'Accepted',
          timeMs: 18 + ((uIdx * 7 + pIdx * 11) % 65),
          memoryKb: 1024 + ((uIdx * 128 + pIdx * 256) % 4096),
          passed: 5,
          total: 5,
          points: 0, // Global board reads points from Problem.points
        });
      }
    }
  }

  console.log('Done! Existing users and data were not touched.');
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});