const connectDB = require('../../../../lib/mongodb');
const { protect, requireAdmin } = require('../../../../lib/auth');
const { json, error } = require('../../../../lib/helpers');

export async function GET(req) {
  try {
    await connectDB();
    const { User, Problem, Contest, Submission } = require('../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const [users, problems, contests, submissions, verdicts] = await Promise.all([
      User.countDocuments(), Problem.countDocuments(), Contest.countDocuments(), Submission.countDocuments(),
      Submission.aggregate([{ $group: { _id: '$verdict', n: { $sum: 1 } } }]),
    ]);
    return json({ users, problems, contests, submissions, verdicts: verdicts.map((v) => ({ verdict: v._id, count: v.n })) });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
