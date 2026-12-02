const connectDB = require('../../../../lib/mongodb');
const { protect, requireAdmin } = require('../../../../lib/auth');
const { json, error } = require('../../../../lib/helpers');

export async function GET(req) {
  try {
    await connectDB();
    const { User } = require('../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    return json({ users: await User.find().sort({ createdAt: -1 }).limit(200).select('name email role createdAt').lean() });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
