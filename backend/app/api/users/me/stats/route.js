const connectDB = require('../../../../../lib/mongodb');
const { protect, pub } = require('../../../../../lib/auth');
const { json, error } = require('../../../../../lib/helpers');

async function globalBoard() {
  const { User, Problem, Submission } = require('../../../../../models');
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
    const user = await protect(req);
    const { Problem, Participation, Submission } = require('../../../../../models');
    const uid = user._id;
    const subs = await Submission.find({ user: uid }).sort({ createdAt: -1 }).populate('problem', 'title slug difficulty topics points').lean();
    const solved = new Map();
    subs.filter((s) => s.verdict === 'Accepted' && s.problem).forEach((s) => solved.set(String(s.problem._id), s.problem));
    const byDifficulty = {};
    (await Problem.aggregate([{ $group: { _id: '$difficulty', n: { $sum: 1 } } }])).forEach((t) => { byDifficulty[t._id] = { solved: 0, total: t.n }; });
    const topics = {};
    solved.forEach((p) => {
      if (byDifficulty[p.difficulty]) byDifficulty[p.difficulty].solved++;
      (p.topics || []).forEach((t) => { topics[t] = (topics[t] || 0) + 1; });
    });
    const day = (d) => new Date(d).toISOString().slice(0, 10), ms = 864e5, now = Date.now();
    const days = new Set(subs.map((s) => day(s.createdAt)));
    const dayCounts = new Map();
    const monthCounts = new Map();
    subs.forEach((s) => {
      const submittedDay = day(s.createdAt);
      const submittedMonth = submittedDay.slice(0, 7);
      dayCounts.set(submittedDay, (dayCounts.get(submittedDay) || 0) + 1);
      monthCounts.set(submittedMonth, (monthCounts.get(submittedMonth) || 0) + 1);
    });
    const weekly = [];
    for (let i = 6; i >= 0; i--) {
      const date = day(now - i * ms);
      weekly.push({ day: date.slice(5), count: dayCounts.get(date) || 0 });
    }
    const formatDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    const monthly = Array.from({ length: 6 }, (_, index) => {
      const firstOffset = 29 - index * 5;
      const lastOffset = firstOffset - 4;
      const start = new Date(now - firstOffset * ms);
      const end = new Date(now - lastOffset * ms);
      let count = 0;
      for (let offset = firstOffset; offset >= lastOffset; offset--) {
        count += dayCounts.get(day(now - offset * ms)) || 0;
      }
      return { day: `${formatDate.format(start)}–${formatDate.format(end)}`, count };
    });
    const currentMonth = new Date(now);
    const quarterly = Array.from({ length: 3 }, (_, index) => {
      const month = new Date(Date.UTC(currentMonth.getUTCFullYear(), currentMonth.getUTCMonth() - 2 + index, 1));
      const monthKey = month.toISOString().slice(0, 7);
      return {
        day: new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(month),
        count: monthCounts.get(monthKey) || 0,
      };
    });
    let streak = 0, si = days.has(day(now)) ? 0 : 1;
    while (days.has(day(now - si * ms))) { streak++; si++; }
    const score = [...solved.values()].reduce((a, p) => a + p.points, 0);
    const board = await globalBoard();
    const rank = board.findIndex((x) => x.userId === String(uid)) + 1 || null;
    const attended = await Participation.countDocuments({ user: uid });
    const trees = [...solved.values()].filter((p) => (p.topics || []).includes('Trees')).length;
    const hard = [...solved.values()].filter((p) => ['Hard', 'Expert'].includes(p.difficulty)).length;
    return json({
      user: pub(user), joined: user.createdAt, score, rank, solvedCount: solved.size, attended, streak, weekly, monthly, quarterly, byDifficulty, topics,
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
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}