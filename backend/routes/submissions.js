const r = require('express').Router();
const { Problem, Contest, Participation, Submission } = require('../models');
const { protect, admin } = require('../middleware/auth');
const { ah, phase } = require('../utils/helpers');
const { judge, LANG } = require('../services/judge');

const last = new Map();                         // simple per-user rate limit
const tooFast = (id) => { const n = Date.now(), p = last.get(id) || 0; last.set(id, n); return n - p < 3000; };

// Contest rules are enforced with the SERVER clock, never the browser's.
async function contestGuard(user, contestId, problem) {
  if (!contestId) return null;
  const c = await Contest.findById(contestId);
  if (!c || phase(c) !== 'ongoing') return 'This contest is not live';
  if (!c.registered.some((id) => id.equals(user._id))) return 'You are not registered for this contest';
  const part = await Participation.findOne({ user: user._id, contest: c._id });
  if (!part) return 'Start the contest first';
  if (Date.now() >= +part.deadline) return 'Your time is over - submissions are closed';
  if (!c.problems.some((id) => id.equals(problem._id))) return 'This problem is not part of the contest';
  return null;
}

async function prepare(req, res) {
  const { problemId, language, code } = req.body;
  if (!LANG[language]) { res.status(400).json({ error: 'Unsupported language' }); return null; }
  if (typeof code !== 'string' || !code.trim() || code.length > 65536) { res.status(400).json({ error: 'Source code must be 1-65536 characters' }); return null; }
  const problem = await Problem.findById(problemId).select('+tests');
  if (!problem) { res.status(404).json({ error: 'Problem not found' }); return null; }
  const denied = await contestGuard(req.user, req.body.contestId, problem);
  if (denied) { res.status(403).json({ error: denied }); return null; }
  if (tooFast(String(req.user._id))) { res.status(429).json({ error: 'Slow down: wait a few seconds between runs' }); return null; }
  return problem;
}

// Run against the visible sample test(s) only. Nothing is stored or scored.
r.post('/run', protect, ah(async (req, res) => {
  const p = await prepare(req, res); if (!p) return;
  const samples = p.tests.filter((t) => !t.hidden);
  const result = await judge(p, req.body.language, req.body.code, samples.length ? samples : p.tests.slice(0, 1), true);
  res.json({ result });
}));

// Full judging on every test (hidden ones included), stored and scored.
r.post('/', protect, ah(async (req, res) => {
  const p = await prepare(req, res); if (!p) return;
  const result = await judge(p, req.body.language, req.body.code, p.tests, false);
  const { contestId, language, code } = req.body;
  let points = 0;
  if (result.verdict === 'Accepted' && contestId &&
      !(await Submission.exists({ user: req.user._id, contest: contestId, problem: p._id, verdict: 'Accepted' }))) points = p.points;  // first acceptance only
  const s = await Submission.create({
    user: req.user._id, problem: p._id, contest: contestId || undefined, language, code, verdict: result.verdict,
    timeMs: result.timeMs, memoryKb: result.memoryKb, passed: result.passed, total: result.total, points,
  });
  res.json({ result, points, submissionId: s._id });
}));

r.get('/mine', protect, ah(async (req, res) => {
  const f = { user: req.user._id };
  if (req.query.contest) f.contest = req.query.contest;
  if (req.query.problem) f.problem = req.query.problem;
  const list = await Submission.find(f).sort({ createdAt: -1 }).limit(200)
    .populate('problem', 'title slug difficulty').populate('contest', 'name').lean();
  res.json({ submissions: list });
}));

r.get('/', protect, admin, ah(async (req, res) => {
  const f = req.query.contest ? { contest: req.query.contest } : {};
  const list = await Submission.find(f).sort({ createdAt: -1 }).limit(100)
    .populate('user', 'name').populate('problem', 'title').populate('contest', 'name').lean();
  res.json({ submissions: list });
}));
module.exports = r;
