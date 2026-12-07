const connectDB = require('../../../../../lib/mongodb');
const { protect } = require('../../../../../lib/auth');
const { json, error, phase } = require('../../../../../lib/helpers');

export async function POST(req, { params }) {
  try {
    await connectDB();
    const { Contest, Participation } = require('../../../../../models');
    const user = await protect(req);
    const { id } = await params;
    const c = await Contest.findById(id);
    if (!c || phase(c) !== 'ongoing') return error('Contest is not live');
    if (!c.registered.some((rid) => rid.equals(user._id))) return error('You are not registered for this contest', 403);
    const key = { user: user._id, contest: c._id };
    let part = await Participation.findOne(key);
    if (!part) {
      const now = Date.now();
      try { part = await Participation.create({ ...key, startedAt: new Date(now), deadline: new Date(Math.min(+c.endTime, now + c.durationMin * 60000)) }); }
      catch { part = await Participation.findOne(key); }
    }
    return json({ now: Date.now(), participation: { startedAt: part.startedAt, deadline: part.deadline } });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
