const r = require('express').Router();
const { User, Problem, Contest, Submission } = require('../models');
const { protect, admin } = require('../middleware/auth');
const { ah } = require('../utils/helpers');
r.use(protect, admin);

r.get('/overview', ah(async (req, res) => {
  const [users, problems, contests, submissions, verdicts] = await Promise.all([
    User.countDocuments(), Problem.countDocuments(), Contest.countDocuments(), Submission.countDocuments(),
    Submission.aggregate([{ $group: { _id: '$verdict', n: { $sum: 1 } } }]),
  ]);
  res.json({ users, problems, contests, submissions, verdicts: verdicts.map((v) => ({ verdict: v._id, count: v.n })) });
}));
r.get('/users', ah(async (req, res) => res.json({ users: await User.find().sort({ createdAt: -1 }).limit(200).select('name email role createdAt').lean() })));
r.put('/users/:id/role', ah(async (req, res) => {
  if (!['user', 'admin', 'superadmin'].includes(req.body.role)) return res.status(400).json({ error: 'Invalid role' });
  if (req.body.role === 'superadmin' && req.user.role !== 'superadmin') return res.status(403).json({ error: 'Only a super admin can grant that role' });
  await User.findByIdAndUpdate(req.params.id, { role: req.body.role }); res.json({ ok: true });
}));
module.exports = r;
