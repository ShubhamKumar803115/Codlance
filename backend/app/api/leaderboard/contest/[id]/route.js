const connectDB = require('../../../../../lib/mongodb');
const { loadUser } = require('../../../../../lib/auth');
const { json, error } = require('../../../../../lib/helpers');

async function contestBoard(contestId) {
  const { User, Participation, Submission } = require('../../../../../models');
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

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { Contest } = require('../../../../../models');
    const user = await loadUser(req);
    const { id } = await params;
    const c = await Contest.findById(id).select('name status');
    if (!c) return error('Contest not found', 404);
    const rows = await contestBoard(c._id);
    return json({ contest: c.name, rows: rows.slice(0, 100), me: user ? rows.find((x) => x.userId === String(user._id)) || null : null });
  } catch (e) { return error(e.message, 500); }
}
