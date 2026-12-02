const connectDB = require('../../../../lib/mongodb');
const { protect } = require('../../../../lib/auth');
const { json, error, parseBody, phase } = require('../../../../lib/helpers');
const { judge, LANG } = require('../../../../services/judge');

const last = new Map();
const tooFast = (id) => { const n = Date.now(), p = last.get(id) || 0; last.set(id, n); return n - p < 3000; };

async function contestGuard(user, contestId, problem) {
  if (!contestId) return null;
  const { Contest, Participation } = require('../../../../models');
  const c = await Contest.findById(contestId);
  if (!c || phase(c) !== 'ongoing') return 'This contest is not live';
  if (!c.registered.some((id) => id.equals(user._id))) return 'You are not registered for this contest';
  const part = await Participation.findOne({ user: user._id, contest: c._id });
  if (!part) return 'Start the contest first';
  if (Date.now() >= +part.deadline) return 'Your time is over - submissions are closed';
  if (!c.problems.some((id) => id.equals(problem._id))) return 'This problem is not part of the contest';
  return null;
}

export async function POST(req) {
  try {
    await connectDB();
    const { Problem } = require('../../../../models');
    const user = await protect(req);
    const body = await parseBody(req);
    const { problemId, language, code } = body;
    if (!LANG[language]) return error('Unsupported language');
    if (typeof code !== 'string' || !code.trim() || code.length > 65536) return error('Source code must be 1-65536 characters');
    const problem = await Problem.findById(problemId).select('+tests');
    if (!problem) return error('Problem not found', 404);
    const denied = await contestGuard(user, body.contestId, problem);
    if (denied) return error(denied, 403);
    if (tooFast(String(user._id))) return error('Slow down: wait a few seconds between runs', 429);
    const samples = problem.tests.filter((t) => !t.hidden);
    const result = await judge(problem, language, code, samples.length ? samples : problem.tests.slice(0, 1), true);
    return json({ result });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
