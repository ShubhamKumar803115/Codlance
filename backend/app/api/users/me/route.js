const bcrypt = require('bcryptjs');
const connectDB = require('../../../../lib/mongodb');
const { protect, pub } = require('../../../../lib/auth');
const { json, error, parseBody } = require('../../../../lib/helpers');

export async function PUT(req) {
  try {
    await connectDB();
    const user = await protect(req);
    const { User } = require('../../../../models');
    const body = await parseBody(req);
    const { name, currentPassword, newPassword } = body;
    const u = await User.findById(user._id).select('+passwordHash');
    if (name !== undefined) {
      if (String(name).trim().length < 3) return error('Name must be at least 3 characters');
      u.name = name.trim();
    }
    if (newPassword) {
      if (newPassword.length < 6) return error('New password must be at least 6 characters');
      if (!(await bcrypt.compare(currentPassword || '', u.passwordHash))) return error('Current password is wrong');
      u.passwordHash = await bcrypt.hash(newPassword, 12);
    }
    await u.save();
    return json({ user: pub(u) });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
