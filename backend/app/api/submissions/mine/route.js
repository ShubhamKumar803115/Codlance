const connectDB = require('../../../../lib/mongodb');
const { protect } = require('../../../../lib/auth');
const { json, error, getParams } = require('../../../../lib/helpers');

export async function GET(req) {
  try {
    await connectDB();
    const { Submission } = require('../../../../models');
    const user = await protect(req);
    const params = getParams(req);
    const f = { user: user._id };
    if (params.contest) f.contest = params.contest;
    if (params.problem) f.problem = params.problem;
    const list = await Submission.find(f).sort({ createdAt: -1 }).limit(200)
      .populate('problem', 'title slug difficulty').populate('contest', 'name').lean();
    return json({ submissions: list });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
