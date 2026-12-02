const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const connectDB = require('../../../../lib/mongodb');
const { sign, pub } = require('../../../../lib/auth');
const { json, error, parseBody } = require('../../../../lib/helpers');

export async function POST(req) {
  try {
    await connectDB();
    const { User } = require('../../../../models');
    const body = await parseBody(req);
    const { name, email, avatar } = body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return error('Valid email required');
    let u = await User.findOne({ email: email.toLowerCase() });
    if (!u) {
      u = await User.create({ name: (name || email.split('@')[0]).trim(), email: email.toLowerCase(),
        passwordHash: await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 12), avatar: avatar || undefined });
    }
    return json({ token: sign(u), user: pub(u) });
  } catch (e) { return error(e.message, 500); }
}
