const connectDB = require('../../../../../lib/mongodb');
const { protect } = require('../../../../../lib/auth');
const { json, error, parseBody, phase } = require('../../../../../lib/helpers');

export async function POST(req, { params }) {
  try {
    await connectDB();
    const { Contest } = require('../../../../../models');
    const user = await protect(req);
    const { id } = await params;
    const body = await parseBody(req);
    const c = await Contest.findById(id);
    if (!c || c.status !== 'published') return error('Contest is not open for registration');
    const now = Date.now();
    if (now >= +new Date(c.registrationDeadline || c.startTime) || now >= +c.endTime) return error('Registration is closed');
    if (c.registered.some((rid) => rid.equals(user._id))) return error('You are already registered', 409);
    if (c.maxParticipants && c.registered.length >= c.maxParticipants) return error('This contest is full');
    if (c.isPrivate && body.inviteCode !== c.inviteCode) return error('Invalid invitation code', 403);
    await Contest.updateOne({ _id: c._id, registered: { $ne: user._id } }, { $push: { registered: user._id } });
    return json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const { Contest } = require('../../../../../models');
    const user = await protect(req);
    const { id } = await params;
    const c = await Contest.findById(id);
    if (!c) return error('Not found', 404);
    if (Date.now() >= +c.startTime) return error('The contest has already started');
    await Contest.updateOne({ _id: c._id }, { $pull: { registered: user._id } });
    return json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
