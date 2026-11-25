const r = require('express').Router();
const { Contest, Participation, Submission } = require('../models');
const { protect, optional, admin } = require('../middleware/auth');
const { ah, phase, isAdmin } = require('../utils/helpers');

const CATS = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Weekly Challenge', 'University Contest', 'Special Contest'];
const brief = (c, u, now) => ({
  _id: c._id, name: c.name, category: c.category, description: c.description, status: c.status,
  startTime: c.startTime, endTime: c.endTime, registrationDeadline: c.registrationDeadline || c.startTime,
  durationMin: c.durationMin, maxParticipants: c.maxParticipants, isPrivate: c.isPrivate,
  phase: phase(c, now), registrations: c.registered.length, problemCount: c.problems.length,
  registered: !!u && c.registered.some((id) => id.equals(u._id)),
});

r.get('/', optional, ah(async (req, res) => {
  const now = Date.now();
  const f = isAdmin(req.user) ? {} : { status: { $in: ['published', 'cancelled'] } };
  const list = await Contest.find(f).sort({ startTime: -1 });
  res.json({ now, contests: list.map((c) => brief(c, req.user, now)) });
}));

r.get('/:id', optional, ah(async (req, res) => {
  const c = await Contest.findById(req.params.id).populate('problems', 'slug title difficulty points topics');
  if (!c || (c.status === 'draft' && !isAdmin(req.user))) return res.status(404).json({ error: 'Contest not found' });
  const now = Date.now(), ph = phase(c, now);
  const part = req.user ? await Participation.findOne({ user: req.user._id, contest: c._id }) : null;
  const canSee = isAdmin(req.user) || ph === 'completed' || (ph === 'ongoing' && part);
  res.json({
    now, contest: { ...brief(c, req.user, now), problems: canSee ? c.problems : [] },
    participation: part && { startedAt: part.startedAt, deadline: part.deadline },
  });
}));

r.post('/:id/register', protect, ah(async (req, res) => {
  const c = await Contest.findById(req.params.id);
  if (!c || c.status !== 'published') return res.status(400).json({ error: 'Contest is not open for registration' });
  const now = Date.now();
  if (now >= +new Date(c.registrationDeadline || c.startTime) || now >= +c.endTime) return res.status(400).json({ error: 'Registration is closed' });
  if (c.registered.some((id) => id.equals(req.user._id))) return res.status(409).json({ error: 'You are already registered' });
  if (c.maxParticipants && c.registered.length >= c.maxParticipants) return res.status(400).json({ error: 'This contest is full' });
  if (c.isPrivate && req.body.inviteCode !== c.inviteCode) return res.status(403).json({ error: 'Invalid invitation code' });
  await Contest.updateOne({ _id: c._id, registered: { $ne: req.user._id } }, { $push: { registered: req.user._id } });
  res.json({ ok: true });
}));

r.delete('/:id/register', protect, ah(async (req, res) => {
  const c = await Contest.findById(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  if (Date.now() >= +c.startTime) return res.status(400).json({ error: 'The contest has already started' });
  await Contest.updateOne({ _id: c._id }, { $pull: { registered: req.user._id } });
  res.json({ ok: true });
}));

// Creates the participation record ONCE; the deadline is computed on the server.
r.post('/:id/start', protect, ah(async (req, res) => {
  const c = await Contest.findById(req.params.id);
  if (!c || phase(c) !== 'ongoing') return res.status(400).json({ error: 'Contest is not live' });
  if (!c.registered.some((id) => id.equals(req.user._id))) return res.status(403).json({ error: 'You are not registered for this contest' });
  const key = { user: req.user._id, contest: c._id };
  let part = await Participation.findOne(key);
  if (!part) {
    const now = Date.now();
    try { part = await Participation.create({ ...key, startedAt: new Date(now), deadline: new Date(Math.min(+c.endTime, now + c.durationMin * 60000)) }); }
    catch { part = await Participation.findOne(key); }   // duplicate click / second tab
  }
  res.json({ now: Date.now(), participation: { startedAt: part.startedAt, deadline: part.deadline } });
}));

// ---------- admin ----------
const fields = (b) => ({
  name: b.name, category: b.category, description: b.description, startTime: b.startTime, endTime: b.endTime,
  registrationDeadline: b.registrationDeadline || b.startTime, durationMin: Number(b.durationMin),
  maxParticipants: Number(b.maxParticipants) || 0, isPrivate: !!b.isPrivate, inviteCode: b.inviteCode, problems: b.problems,
});
const invalid = (b) => {
  if (!b.name || b.name.trim().length < 3) return 'Contest name is required';
  if (!CATS.includes(b.category)) return 'Invalid category';
  if (!(+new Date(b.startTime) < +new Date(b.endTime))) return 'End time must be after start time';
  if (!(b.durationMin >= 5 && b.durationMin <= 600)) return 'Duration must be 5-600 minutes';
  if (!Array.isArray(b.problems) || !b.problems.length) return 'Select at least one problem';
  if (b.isPrivate && !b.inviteCode) return 'Private contests need an invitation code';
};
r.post('/', protect, admin, ah(async (req, res) => {
  const e = invalid(req.body); if (e) return res.status(400).json({ error: e });
  const c = await Contest.create({ ...fields(req.body), createdBy: req.user._id, status: 'draft' });
  res.json({ contest: { _id: c._id } });
}));
r.put('/:id', protect, admin, ah(async (req, res) => {
  const e = invalid(req.body); if (e) return res.status(400).json({ error: e });
  const c = await Contest.findByIdAndUpdate(req.params.id, fields(req.body), { new: true });
  c ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found' });
}));
r.delete('/:id', protect, admin, ah(async (req, res) => {
  await Contest.findByIdAndDelete(req.params.id); await Participation.deleteMany({ contest: req.params.id });
  res.json({ ok: true });
}));
const setStatus = (status) => ah(async (req, res) => {
  const c = await Contest.findByIdAndUpdate(req.params.id, { status }, { new: true });
  c ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found' });
});
r.post('/:id/publish', protect, admin, setStatus('published'));
r.post('/:id/cancel', protect, admin, setStatus('cancelled'));
// Admin starts a contest right now; it ends after durationMin (server clock).
r.post('/:id/go-live', protect, admin, ah(async (req, res) => {
  const c = await Contest.findById(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const now = new Date();
  Object.assign(c, { status: 'published', startTime: now, registrationDeadline: now, endTime: new Date(+now + c.durationMin * 60000) });
  await c.save(); res.json({ ok: true, endTime: c.endTime });
}));
r.post('/:id/end', protect, admin, ah(async (req, res) => {
  const c = await Contest.findByIdAndUpdate(req.params.id, { endTime: new Date() }, { new: true });
  c ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found' });
}));
r.get('/:id/registrations', protect, admin, ah(async (req, res) => {
  const c = await Contest.findById(req.params.id).populate('registered', 'name email');
  if (!c) return res.status(404).json({ error: 'Not found' });
  const started = new Set((await Participation.find({ contest: c._id }).select('user').lean()).map((p) => String(p.user)));
  res.json({ users: c.registered.map((u) => ({ _id: u._id, name: u.name, email: u.email, started: started.has(String(u._id)) })) });
}));
module.exports = r;
