const connectDB = require('../../../lib/mongodb');
const { loadUser, protect, requireAdmin, isAdmin } = require('../../../lib/auth');
const { json, error, parseBody, getParams, slugify, esc, POINTS } = require('../../../lib/helpers');

export async function GET(req) {
  try {
    await connectDB();
    const { Problem, Submission } = require('../../../models');
    const user = await loadUser(req);
    const params = getParams(req);
    const f = {};
    if (params.difficulty) f.difficulty = params.difficulty;
    if (params.topic) f.topics = params.topic;
    if (params.q) { const rx = new RegExp(esc(params.q), 'i'); f.$or = [{ title: rx }, { topics: rx }]; }
    const list = await Problem.find(f).select('slug title difficulty topics points').sort({ points: 1, title: 1 }).lean();
    const solved = new Set();
    if (user) (await Submission.distinct('problem', { user: user._id, verdict: 'Accepted' })).forEach((x) => solved.add(String(x)));
    return json({ problems: list.map((p) => ({ ...p, solved: solved.has(String(p._id)) })) });
  } catch (e) { return error(e.message, 500); }
}

export async function POST(req) {
  try {
    await connectDB();
    const { Problem } = require('../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const body = await parseBody(req);
    const bad = (b) => {
      if (!b.title || b.title.trim().length < 3) return 'Title is required';
      if (!POINTS[b.difficulty]) return 'Difficulty must be Easy, Medium, Hard or Expert';
      if (!b.description) return 'Description is required';
      if (!Array.isArray(b.tests) || !b.tests.length || b.tests.some((t) => typeof t.input !== 'string' || typeof t.output !== 'string')) return 'At least one test case (input and output) is required';
    };
    const e = bad(body); if (e) return error(e);
    let slug = slugify(body.title);
    if (await Problem.exists({ slug })) slug += '-' + Math.random().toString(36).slice(2, 6);
    const fields = { title: body.title, difficulty: body.difficulty, topics: body.topics, description: body.description,
      sampleInput: body.sampleInput, sampleOutput: body.sampleOutput, explanation: body.explanation,
      timeLimit: body.timeLimit, memoryLimit: body.memoryLimit, points: body.points || POINTS[body.difficulty], tests: body.tests };
    const p = await Problem.create({ ...fields, slug });
    return json({ problem: { _id: p._id, slug: p.slug } });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
