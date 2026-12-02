const connectDB = require('../../../../../lib/mongodb');
const { protect, requireAdmin } = require('../../../../../lib/auth');
const { json, error } = require('../../../../../lib/helpers');

export async function POST(req, { params }) {
  try {
    await connectDB();
    const { Contest } = require('../../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const { id } = await params;
    const c = await Contest.findByIdAndUpdate(id, { endTime: new Date() }, { new: true });
    return c ? json({ ok: true }) : error('Not found', 404);
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
