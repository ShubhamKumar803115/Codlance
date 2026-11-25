const r = require('express').Router();
const { User, Problem, Contest, Participation, Submission } = require('../models');
const { optional } = require('../middleware/auth');
const { ah } = require('../utils/helpers');

// Global ranking: sum of points of distinct solved problems (rankings are computed on the server).
async function globalBoard() {
  const acc = await Submission.find({ verdict: 'Accepted' }).select('user problem createdAt').lean();
  const pts = new Map((await Problem.find().select('points').lean()).map((p) => [String(p._id), p.points]));
  const seen = new Set(), by = new Map();
  for (const s of acc) {
    const k = s.user + '|' + s.problem;
    if (seen.has(k) || !pts.has(String(s.problem))) continue;
    seen.add(k);
    const e = by.get(String(s.user)) || { score: 0, solved: 0, last: 0 };
    e.score += pts.get(String(s.problem)); e.solved++; e.last = Math.max(e.last, +s.createdAt);
    by.set(String(s.user), e);
  }
  const users = await User.find({ _id: { $in: [...by.keys()] } }).select('name').lean();
  const name = new Map(users.map((u) => [String(u._id), u.name]));
  return [...by.entries()].map(([id, e]) => ({ userId: id, name: name.get(id) || 'Unknown', ...e }))
    .sort((a, b) => b.score - a.score || b.solved - a.solved || a.last - b.last)
    .map((x, i) => ({ ...x, rank: i + 1 }));
}

// Contest ranking: score, solved, then penalty = minutes to each solve + 10 per wrong try before it.
async function contestBoard(contestId) {
  const subs = await Submission.find({ contest: contestId }).sort({ createdAt: 1 }).select('user problem verdict createdAt points').lean();
  const parts = new Map((await Participation.find({ contest: contestId }).lean()).map((p) => [String(p.user), +p.startedAt]));
  const rows = new Map();
  for (const s of subs) {
    const u = String(s.user), e = rows.get(u) || { score: 0, solved: 0, penalty: 0, last: 0, probs: new Map() };
    const st = e.probs.get(String(s.problem)) || { done: false, wrong: 0 };
    if (!st.done) {
      if (s.verdict === 'Accepted') {
        st.done = true; e.score += s.points || 0; e.solved++; e.last = +s.createdAt;
        e.penalty += Math.round((+s.createdAt - (parts.get(u) || +s.createdAt)) / 60000) + 10 * st.wrong;
      } else st.wrong++;
    }
    e.probs.set(String(s.problem), st); rows.set(u, e);
  }
  const users = await User.find({ _id: { $in: [...rows.keys()] } }).select('name').lean();
  const name = new Map(users.map((x) => [String(x._id), x.name]));
  return [...rows.entries()].map(([id, e]) => ({ userId: id, name: name.get(id) || 'Unknown', score: e.score, solved: e.solved, penalty: e.penalty, last: e.last }))
    .sort((a, b) => b.score - a.score || b.solved - a.solved || a.penalty - b.penalty || a.last - b.last)
    .map((x, i) => ({ ...x, rank: i + 1 }));
}

r.get('/', optional, ah(async (req, res) => {
  const rows = await globalBoard();
  res.json({ rows: rows.slice(0, 100), me: req.user ? rows.find((x) => x.userId === String(req.user._id)) || null : null });
}));
r.get('/contest/:id', optional, ah(async (req, res) => {
  const c = await Contest.findById(req.params.id).select('name status');
  if (!c) return res.status(404).json({ error: 'Contest not found' });
  const rows = await contestBoard(c._id);
  res.json({ contest: c.name, rows: rows.slice(0, 100), me: req.user ? rows.find((x) => x.userId === String(req.user._id)) || null : null });
}));
module.exports = r;
module.exports.globalBoard = globalBoard;
