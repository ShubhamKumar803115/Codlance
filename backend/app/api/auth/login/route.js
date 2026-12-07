const bcrypt = require('bcryptjs');
const connectDB = require('../../../../lib/mongodb');
const { sign, pub } = require('../../../../lib/auth');
const { json, error, parseBody } = require('../../../../lib/helpers');

export async function POST(req) {
  try {
    await connectDB();
    const { User } = require('../../../../models');
    const body = await parseBody(req);
    const u = await User.findOne({ email: String(body.email || '').toLowerCase() }).select('+passwordHash');
    if (!u || !(await bcrypt.compare(body.password || '', u.passwordHash)))
      return error('Invalid email or password', 401);
    return json({ token: sign(u), user: pub(u) });
  } catch (e) { return error(e.message, 500); }
}
