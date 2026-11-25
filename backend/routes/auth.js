const r = require('express').Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { User } = require('../models');
const { protect, sign } = require('../middleware/auth');
const { ah, pub } = require('../utils/helpers');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

r.post('/register', ah(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || name.trim().length < 3 || !/^\S+@\S+\.\S+$/.test(email || '') || !password || password.length < 6)
    return res.status(400).json({ error: 'Name (3+ chars), a valid email and a password (6+ chars) are required' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ error: 'Email already registered' });
  const u = await User.create({ name: name.trim(), email, passwordHash: await bcrypt.hash(password, 12) });
  res.json({ token: sign(u), user: pub(u) });
}));

r.post('/login', ah(async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+passwordHash');
  if (!u || !(await bcrypt.compare(req.body.password || '', u.passwordHash))) return res.status(401).json({ error: 'Invalid email or password' });
  res.json({ token: sign(u), user: pub(u) });
}));

r.get('/me', protect, (req, res) => res.json({ user: pub(req.user) }));

// Google / GitHub / LinkedIn se aaye user ko apna JWT de do
r.post('/social', ah(async (req, res) => {
  const { name, email, avatar } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email))
    return res.status(400).json({ error: 'Valid email required' });

  let u = await User.findOne({ email: email.toLowerCase() });
  if (!u) {
    u = await User.create({
      name: (name || email.split('@')[0]).trim(),
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 12),
      avatar: avatar || undefined,
    });
  }
  res.json({ token: sign(u), user: pub(u) });
}));

r.post('/forgot', ah(async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  const out = { ok: true, message: 'If the account exists, a reset code was created.' };
  if (u) {
    const code = String(crypto.randomInt(100000, 999999));
    u.resetHash = sha(code); u.resetExpires = new Date(Date.now() + 10 * 60 * 1000); await u.save();
    console.log(`[reset] code for ${u.email}: ${code}`);  // plug an email provider in here
    if (process.env.SHOW_RESET_CODE === 'true') out.devCode = code;
  }
  res.json(out);
}));

r.post('/reset', ah(async (req, res) => {
  const { email, code, password } = req.body;
  const u = await User.findOne({ email: String(email || '').toLowerCase(), resetExpires: { $gt: new Date() } }).select('+resetHash');
  if (!u || u.resetHash !== sha(code) || !password || password.length < 6) return res.status(400).json({ error: 'Invalid or expired code' });
  u.passwordHash = await bcrypt.hash(password, 12); u.resetHash = undefined; u.resetExpires = undefined; await u.save();
  res.json({ ok: true });
}));
module.exports = r;