const bcrypt = require('bcryptjs');
const connectDB = require('../../../../lib/mongodb');
const { sign, pub } = require('../../../../lib/auth');
const { json, error, parseBody } = require('../../../../lib/helpers');

export async function POST(req) {
  try {
    await connectDB();
    const { User } = require('../../../../models');
    const body = await parseBody(req);
    const { name, email, password } = body;
    if (!name || name.trim().length < 3 || !/^\S+@\S+\.\S+$/.test(email || '') || !password || password.length < 6)
      return error('Name (3+ chars), a valid email and a password (6+ chars) are required');
    if (await User.findOne({ email: email.toLowerCase() })) return error('Email already registered', 409);
    const u = await User.create({ name: name.trim(), email, passwordHash: await bcrypt.hash(password, 12) });
    return json({ token: sign(u), user: pub(u) });
  } catch (e) { return error(e.message, 500); }
}
