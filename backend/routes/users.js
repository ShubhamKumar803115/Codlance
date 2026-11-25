const r = require('express').Router();
const bcrypt = require('bcryptjs');
const { User, Problem, Participation, Submission } = require('../models');
const { protect } = require('../middleware/auth');
const { ah, pub } = require('../utils/helpers');
const { globalBoard } = require('./leaderboard');

r.get('/me/stats', protect, ah(async (req, res) => {
  const uid = req.user._id;
  const subs = await Submission.find({ user: uid }).sort({ createdAt: -1 }).populate('problem', 'title slug difficulty topics points').lean();
  const solved = new Map();
  subs.filter((s) => s.verdict === 'Accepted' && s.problem).forEach((s) => solved.set(String(s.problem._id), s.problem));
  const byDifficulty = {};
  (await Problem.aggregate([{ $group: { _id: '$difficulty', n: { $sum: 1 } } }])).forEach((t) => { byDifficulty[t._id] = { solved: 0, total: t.n }; });
  const topics = {};
  solved.forEach((p) => {
    if (byDifficulty[p.difficulty]) byDifficulty[p.difficulty].solved++;
    p.topics.forEach((t) => { topics[t] = (topics[t] || 0) + 1; });
  });
  const day = (d) => new Date(d).toISOString().slice(0, 10), ms = 864e5, now = Date.now();
  const days = new Set(subs.map((s) => day(s.createdAt)));
  const weekly = [];
  for (let i = 6; i >= 0; i--) weekly.push({ day: day(now - i * ms).slice(5), count: subs.filter((s) => day(s.createdAt) === day(now - i * ms)).length });
  let streak = 0, i = days.has(day(now)) ? 0 : 1;
  while (days.has(day(now - i * ms))) { streak++; i++; }
  const score = [...solved.values()].reduce((a, p) => a + p.points, 0);
  const board = await globalBoard();
  const rank = board.findIndex((x) => x.userId === String(uid)) + 1 || null;
  const attended = await Participation.countDocuments({ user: uid });
  const trees = [...solved.values()].filter((p) => p.topics.includes('Trees')).length;
  const hard = [...solved.values()].filter((p) => ['Hard', 'Expert'].includes(p.difficulty)).length;
  res.json({
    user: pub(req.user), joined: req.user.createdAt, score, rank, solvedCount: solved.size, attended, streak, weekly, byDifficulty, topics,
    submissions: subs.length, acceptance: subs.length ? Math.round((100 * subs.filter((s) => s.verdict === 'Accepted').length) / subs.length) : 0,
    recent: subs.slice(0, 6).map((s) => ({ _id: s._id, title: s.problem && s.problem.title, slug: s.problem && s.problem.slug, language: s.language, verdict: s.verdict, createdAt: s.createdAt })),
    achievements: [
      { key: 'first', title: 'First Launch', desc: 'Solve your first problem', earned: solved.size >= 1 },
      { key: 'ten', title: 'Double Digits', desc: 'Solve 10 problems', earned: solved.size >= 10 },
      { key: 'trees', title: 'Tree Climber', desc: 'Solve 5 tree problems', earned: trees >= 5 },
      { key: 'hard', title: 'Algorithm Ace', desc: 'Solve a Hard or Expert problem', earned: hard >= 1 },
      { key: 'contest', title: 'Contender', desc: 'Take part in a contest', earned: attended >= 1 },
      { key: 'streak', title: 'On Fire', desc: 'Code 3 days in a row', earned: streak >= 3 },
    ],
  });
}));

r.put('/me', protect, ah(async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const u = await User.findById(req.user._id).select('+passwordHash');
  if (name !== undefined) { if (String(name).trim().length < 3) return res.status(400).json({ error: 'Name must be at least 3 characters' }); u.name = name.trim(); }
  if (newPassword) {
    if (newPassword.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' });
    if (!(await bcrypt.compare(currentPassword || '', u.passwordHash))) return res.status(400).json({ error: 'Current password is wrong' });
    u.passwordHash = await bcrypt.hash(newPassword, 12);
  }
  await u.save(); res.json({ user: pub(u) });
}));
module.exports = r;
