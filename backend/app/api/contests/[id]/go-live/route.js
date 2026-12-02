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
    const c = await Contest.findById(id);
    if (!c) return error('Not found', 404);
    const now = new Date();
    Object.assign(c, { status: 'published', startTime: now, registrationDeadline: now, endTime: new Date(+now + c.durationMin * 60000) });
    await c.save();
    return json({ ok: true, endTime: c.endTime });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
