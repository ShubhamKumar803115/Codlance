const connectDB = require('../../../../lib/mongodb');
const { loadUser, protect, requireAdmin, isAdmin } = require('../../../../lib/auth');
const { json, error, parseBody, phase } = require('../../../../lib/helpers');

const CATS = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Weekly Challenge', 'University Contest', 'Special Contest'];
const brief = (c, u, now) => ({
  _id: c._id, name: c.name, category: c.category, description: c.description, status: c.status,
  startTime: c.startTime, endTime: c.endTime, registrationDeadline: c.registrationDeadline || c.startTime,
  durationMin: c.durationMin, maxParticipants: c.maxParticipants, isPrivate: c.isPrivate,
  isPaid: c.isPaid, entryFee: c.entryFee, prizePool: c.prizePool,
  phase: phase(c, now), registrations: c.registered.length, problemCount: c.problems.length,
  registered: !!u && c.registered.some((id) => id.equals(u._id)),
});

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { Contest, Participation } = require('../../../../models');
    const user = await loadUser(req);
    const { id } = await params;
    const c = await Contest.findById(id).populate('problems', 'slug title difficulty points topics');
    if (!c || (c.status === 'draft' && !isAdmin(user))) return error('Contest not found', 404);
    const now = Date.now(), ph = phase(c, now);
    const part = user ? await Participation.findOne({ user: user._id, contest: c._id }) : null;
    const canSee = isAdmin(user) || ph === 'completed' || (ph === 'ongoing' && part);
    return json({
      now, contest: { ...brief(c, user, now), problems: canSee ? c.problems : [] },
      participation: part && { startedAt: part.startedAt, deadline: part.deadline },
    });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function PUT(req, { params }) {
  try {
    await connectDB();
    const { Contest } = require('../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const { id } = await params;
    const body = await parseBody(req);
    const invalid = (b) => {
      if (!b.name || b.name.trim().length < 3) return 'Contest name is required';
      if (!CATS.includes(b.category)) return 'Invalid category';
      if (!(+new Date(b.startTime) < +new Date(b.endTime))) return 'End time must be after start time';
      if (!(b.durationMin >= 5 && b.durationMin <= 600)) return 'Duration must be 5-600 minutes';
      if (!Number.isFinite(Number(b.entryFee ?? 0)) || Number(b.entryFee ?? 0) < 0) return 'Entry fee must be a non-negative number';
      if (!Number.isFinite(Number(b.prizePool ?? 0)) || Number(b.prizePool ?? 0) < 0) return 'Prize pool must be a non-negative number';
      if (!Array.isArray(b.problems) || !b.problems.length) return 'Select at least one problem';
      if (b.isPrivate && !b.inviteCode) return 'Private contests need an invitation code';
    };
    const e = invalid(body); if (e) return error(e);
    const fields = { name: body.name, category: body.category, description: body.description,
      startTime: body.startTime, endTime: body.endTime, registrationDeadline: body.registrationDeadline || body.startTime,
      durationMin: Number(body.durationMin), maxParticipants: Number(body.maxParticipants) || 0,
      isPaid: body.isPaid === true, entryFee: Number(body.entryFee ?? 0), prizePool: Number(body.prizePool ?? 0),
      isPrivate: !!body.isPrivate, inviteCode: body.inviteCode, problems: body.problems };
    const c = await Contest.findByIdAndUpdate(id, fields, { new: true, runValidators: true });
    return c ? json({ ok: true }) : error('Not found', 404);
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const { Contest, Participation } = require('../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const { id } = await params;
    await Contest.findByIdAndDelete(id);
    await Participation.deleteMany({ contest: id });
    return json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
