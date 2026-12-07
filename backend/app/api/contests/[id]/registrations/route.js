const connectDB = require('../../../../../lib/mongodb');
const { protect, requireAdmin } = require('../../../../../lib/auth');
const { json, error } = require('../../../../../lib/helpers');

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { Contest, Participation } = require('../../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const { id } = await params;
    const c = await Contest.findById(id).populate('registered', 'name email');
    if (!c) return error('Not found', 404);
    const started = new Set((await Participation.find({ contest: c._id }).select('user').lean()).map((p) => String(p.user)));
    return json({ users: c.registered.map((u) => ({ _id: u._id, name: u.name, email: u.email, started: started.has(String(u._id)) })) });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
