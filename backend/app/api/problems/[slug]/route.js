const connectDB = require('../../../../lib/mongodb');
const { loadUser, protect, requireAdmin, isAdmin } = require('../../../../lib/auth');
const { json, error, parseBody, POINTS } = require('../../../../lib/helpers');

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { Problem, Contest, Participation } = require('../../../../models');
    const user = await loadUser(req);
    const { slug } = await params;
    const p = await Problem.findOne({ slug }).lean();
    if (!p) return error('Problem not found', 404);
    if (!isAdmin(user)) {
      const now = new Date();
      const live = await Contest.find({ status: 'published', problems: p._id, startTime: { $lte: now }, endTime: { $gt: now } }).select('_id');
      if (live.length) {
        const ok = user && (await Participation.exists({ user: user._id, contest: { $in: live.map((c) => c._id) } }));
        if (!ok) return error('This problem belongs to a live contest', 403);
      }
    }
    return json({ problem: p });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function PUT(req, { params }) {
  try {
    await connectDB();
    const { Problem } = require('../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const { slug } = await params;
    const body = await parseBody(req);
    const bad = (b) => {
      if (!b.title || b.title.trim().length < 3) return 'Title is required';
      if (!POINTS[b.difficulty]) return 'Difficulty must be Easy, Medium, Hard or Expert';
      if (!b.description) return 'Description is required';
      if (!Array.isArray(b.tests) || !b.tests.length || b.tests.some((t) => typeof t.input !== 'string' || typeof t.output !== 'string')) return 'At least one test case (input and output) is required';
    };
    const e = bad(body); if (e) return error(e);
    const fields = { title: body.title, difficulty: body.difficulty, topics: body.topics, description: body.description,
      sampleInput: body.sampleInput, sampleOutput: body.sampleOutput, explanation: body.explanation,
      timeLimit: body.timeLimit, memoryLimit: body.memoryLimit, points: body.points, tests: body.tests };
    // slug might be an ID or a slug — try both
    const p = await Problem.findOneAndUpdate(
      { $or: [{ slug }, { _id: slug.match(/^[0-9a-f]{24}$/) ? slug : undefined }].filter(Boolean) },
      fields, { new: true, runValidators: true }
    );
    return p ? json({ ok: true }) : error('Not found', 404);
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const { Problem } = require('../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const { slug } = await params;
    await Problem.findOneAndDelete({ $or: [{ slug }, { _id: slug.match(/^[0-9a-f]{24}$/) ? slug : undefined }].filter(Boolean) });
    return json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
