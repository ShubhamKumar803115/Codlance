exports.ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
exports.slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
exports.esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
exports.isAdmin = (u) => !!u && ['admin', 'superadmin'].includes(u.role);
exports.pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
exports.POINTS = { Easy: 100, Medium: 200, Hard: 300, Expert: 500 };
// Contest phase is always computed from SERVER time.
exports.phase = (c, now = Date.now()) => {
  if (c.status !== 'published') return c.status;
  const s = +new Date(c.startTime), e = +new Date(c.endTime), r = +new Date(c.registrationDeadline || c.startTime);
  if (now >= e) return 'completed';
  if (now >= s) return 'ongoing';
  return now < r ? 'registration' : 'upcoming';
};
