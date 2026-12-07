const crypto = require('crypto');
const connectDB = require('../../../../lib/mongodb');
const { json, error, parseBody } = require('../../../../lib/helpers');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

export async function POST(req) {
  try {
    await connectDB();
    const { User } = require('../../../../models');
    const body = await parseBody(req);
    const u = await User.findOne({ email: String(body.email || '').toLowerCase() });
    const out = { ok: true, message: 'If the account exists, a reset code was created.' };
    if (u) {
      const code = String(crypto.randomInt(100000, 999999));
      u.resetHash = sha(code); u.resetExpires = new Date(Date.now() + 10 * 60 * 1000); await u.save();
      console.log('[reset] code for ' + u.email + ': ' + code);
      if (process.env.SHOW_RESET_CODE === 'true') out.devCode = code;
    }
    return json(out);
  } catch (e) { return error(e.message, 500); }
}
