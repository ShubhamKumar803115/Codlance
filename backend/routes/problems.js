const r = require('express').Router();
const { Problem, Contest, Participation, Submission } = require('../models');
const { protect, optional, admin } = require('../middleware/auth');
const { ah, slugify, esc, isAdmin, POINTS } = require('../utils/helpers');

r.get('/', optional, ah(async (req, res) => {
  const f = {};
  if (req.query.difficulty) f.difficulty = req.query.difficulty;
  if (req.query.q) { const rx = new RegExp(esc(req.query.q), 'i'); f.$or = [{ title: rx }, { topics: rx }]; }
  const list = await Problem.find(f).select('slug title difficulty topics points').sort({ points: 1, title: 1 }).lean();
  const solved = new Set();
  if (req.user) (await Submission.distinct('problem', { user: req.user._id, verdict: 'Accepted' })).forEach((x) => solved.add(String(x)));
  res.json({ problems: list.map((p) => ({ ...p, solved: solved.has(String(p._id)) })) });
}));

r.get('/:slug', optional, ah(async (req, res) => {
  const p = await Problem.findOne({ slug: req.params.slug }).lean();   // tests are select:false, never sent
  if (!p) return res.status(404).json({ error: 'Problem not found' });
  if (!isAdmin(req.user)) {       // problems of a live contest are only visible to participants
    const now = new Date();
    const live = await Contest.find({ status: 'published', problems: p._id, startTime: { $lte: now }, endTime: { $gt: now } }).select('_id');
    if (live.length) {
      const ok = req.user && (await Participation.exists({ user: req.user._id, contest: { $in: live.map((c) => c._id) } }));
      if (!ok) return res.status(403).json({ error: 'This problem belongs to a live contest' });
    }
  }
  res.json({ problem: p });
}));

const body = (b) => ({
  title: b.title, difficulty: b.difficulty, topics: b.topics, description: b.description, sampleInput: b.sampleInput,
  sampleOutput: b.sampleOutput, explanation: b.explanation, timeLimit: b.timeLimit, memoryLimit: b.memoryLimit, points: b.points, tests: b.tests,
});
const bad = (b) => {
  if (!b.title || b.title.trim().length < 3) return 'Title is required';
  if (!POINTS[b.difficulty]) return 'Difficulty must be Easy, Medium, Hard or Expert';
  if (!b.description) return 'Description is required';
  if (!Array.isArray(b.tests) || !b.tests.length || b.tests.some((t) => typeof t.input !== 'string' || typeof t.output !== 'string')) return 'At least one test case (input and output) is required';
};

r.post('/', protect, admin, ah(async (req, res) => {
  const e = bad(req.body); if (e) return res.status(400).json({ error: e });
  let slug = slugify(req.body.title);
  if (await Problem.exists({ slug })) slug += '-' + Math.random().toString(36).slice(2, 6);
  const p = await Problem.create({ ...body(req.body), slug, points: req.body.points || POINTS[req.body.difficulty] });
  res.json({ problem: { _id: p._id, slug: p.slug } });
}));
r.put('/:id', protect, admin, ah(async (req, res) => {
  const e = bad(req.body); if (e) return res.status(400).json({ error: e });
  const p = await Problem.findByIdAndUpdate(req.params.id, body(req.body), { new: true, runValidators: true });
  p ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found' });
}));
r.delete('/:id', protect, admin, ah(async (req, res) => { await Problem.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));
module.exports = r;
