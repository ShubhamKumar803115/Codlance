const connectDB = require('../../../lib/mongodb');
const { protect, requireAdmin } = require('../../../lib/auth');
const { json, error, parseBody, getParams, phase } = require('../../../lib/helpers');
const { judge, LANG } = require('../../../services/judge');

const last = new Map();
const tooFast = (id) => { const n = Date.now(), p = last.get(id) || 0; last.set(id, n); return n - p < 3000; };

async function contestGuard(user, contestId, problem) {
  if (!contestId) return null;
  const { Contest, Participation } = require('../../../models');
  const c = await Contest.findById(contestId);
  if (!c || phase(c) !== 'ongoing') return 'This contest is not live';
  if (!c.registered.some((id) => id.equals(user._id))) return 'You are not registered for this contest';
  const part = await Participation.findOne({ user: user._id, contest: c._id });
  if (!part) return 'Start the contest first';
  if (Date.now() >= +part.deadline) return 'Your time is over - submissions are closed';
  if (!c.problems.some((id) => id.equals(problem._id))) return 'This problem is not part of the contest';
  return null;
}

async function prepare(req, user) {
  const body = await parseBody(req);
  const { problemId, language, code } = body;
  if (!LANG[language]) return { err: error('Unsupported language') };
  if (typeof code !== 'string' || !code.trim() || code.length > 65536) return { err: error('Source code must be 1-65536 characters') };
  const { Problem } = require('../../../models');
  const problem = await Problem.findById(problemId).select('+tests');
  if (!problem) return { err: error('Problem not found', 404) };
  const denied = await contestGuard(user, body.contestId, problem);
  if (denied) return { err: error(denied, 403) };
  if (tooFast(String(user._id))) return { err: error('Slow down: wait a few seconds between runs', 429) };
  return { problem, body };
}

export async function POST(req) {
  try {
    await connectDB();
    const { Submission } = require('../../../models');
    const user = await protect(req);
    const { problem, body, err: prepErr } = await prepare(req, user);
    if (prepErr) return prepErr;
    const result = await judge(problem, body.language, body.code, problem.tests, false);
    const { contestId, language, code } = body;
    let points = 0;
    if (result.verdict === 'Accepted' && contestId &&
        !(await Submission.exists({ user: user._id, contest: contestId, problem: problem._id, verdict: 'Accepted' }))) points = problem.points;
    const s = await Submission.create({
      user: user._id, problem: problem._id, contest: contestId || undefined, language, code, verdict: result.verdict,
      timeMs: result.timeMs, memoryKb: result.memoryKb, passed: result.passed, total: result.total, points,
    });
    return json({ result, points, submissionId: s._id });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function GET(req) {
  try {
    await connectDB();
    const { Submission } = require('../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const params = getParams(req);
    const f = params.contest ? { contest: params.contest } : {};
    const list = await Submission.find(f).sort({ createdAt: -1 }).limit(100)
      .populate('user', 'name').populate('problem', 'title').populate('contest', 'name').lean();
    return json({ submissions: list });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
