require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./lib/mongodb');
const { Contest, Problem, User } = require('./models');

async function seedPaidTest() {
  await connectDB();

  const existingProblems = await Problem.find({}).limit(8);
  if (existingProblems.length < 3) {
    console.error('Not enough problems in DB to attach to contests.');
    await mongoose.disconnect();
    process.exit(1);
  }

  const creator = await User.findOne({});
  const now = Date.now();
  const MIN = 60 * 1000;
  const DAY = 24 * 60 * MIN;

  const paidContests = [
    {
      name: 'Codlance Pro Sprint (Live Paid Test)',
      category: 'Intermediate',
      description:
        'Live paid showdown with a ₹2,500 prize pool. Complete the ₹99 entry checkout to unlock and start solving immediately.',
      status: 'published',
      isPaid: true,
      entryFee: 99,
      prizePool: 2500,
      startTime: new Date(now - 15 * MIN),
      durationMin: 120,
      endTime: new Date(now + 105 * MIN),
      problems: existingProblems.slice(0, 4).map((p) => p._id),
      registered: [],
      createdBy: creator ? creator._id : undefined,
    },
    {
      name: 'Grandmaster Cash Cup (Upcoming Paid Test)',
      category: 'Advanced',
      description:
        'Flagship paid championship starting in 2 days with a ₹10,000 prize pool. Test ₹299 registration checkout now.',
      status: 'published',
      isPaid: true,
      entryFee: 299,
      prizePool: 10000,
      startTime: new Date(now + 2 * DAY),
      durationMin: 150,
      endTime: new Date(now + 2 * DAY + 150 * MIN),
      problems: existingProblems.slice(3, 8).map((p) => p._id),
      registered: [],
      createdBy: creator ? creator._id : undefined,
    },
  ];

  let added = 0;
  let updated = 0;

  for (const c of paidContests) {
    const exists = await Contest.findOne({ name: c.name });
    if (exists) {
      await Contest.updateOne(
        { _id: exists._id },
        {
          $set: {
            status: 'published',
            isPaid: c.isPaid,
            entryFee: c.entryFee,
            prizePool: c.prizePool,
            startTime: c.startTime,
            endTime: c.endTime,
            durationMin: c.durationMin,
          },
        }
      );
      updated++;
      continue;
    }

    await Contest.create(c);
    added++;
  }

  console.log(`Paid test contests -> added: ${added}, refreshed: ${updated}`);
  await mongoose.disconnect();
  process.exit(0);
}

seedPaidTest().catch((err) => {
  console.error('Paid test seed failed:', err);
  process.exit(1);
});