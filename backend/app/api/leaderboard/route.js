const connectDB = require('../../../lib/mongodb');
const { loadUser } = require('../../../lib/auth');
const { json, error } = require('../../../lib/helpers');

async function globalBoard() {
  const { User, Problem, Submission } = require('../../../models');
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

export async function GET(req) {
  try {
    await connectDB();
    const user = await loadUser(req);
    const rows = await globalBoard();
    return json({ rows: rows.slice(0, 100), me: user ? rows.find((x) => x.userId === String(user._id)) || null : null });
  } catch (e) { return error(e.message, 500); }
}
