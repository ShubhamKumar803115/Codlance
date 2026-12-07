const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const connectDB = require('../../../../lib/mongodb');
const { json, error, parseBody } = require('../../../../lib/helpers');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

export async function POST(req) {
  try {
    await connectDB();
    const { User } = require('../../../../models');
    const body = await parseBody(req);
    const { email, code, password } = body;
    const u = await User.findOne({ email: String(email || '').toLowerCase(), resetExpires: { $gt: new Date() } }).select('+resetHash');
    if (!u || u.resetHash !== sha(code) || !password || password.length < 6) return error('Invalid or expired code');
    u.passwordHash = await bcrypt.hash(password, 12); u.resetHash = undefined; u.resetExpires = undefined; await u.save();
    return json({ ok: true });
  } catch (e) { return error(e.message, 500); }
}
