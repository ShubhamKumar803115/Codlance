const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { isAdmin } = require('../utils/helpers');

async function load(req) {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  if (!t) return null;
  try { return await User.findById(jwt.verify(t, process.env.JWT_SECRET).id); } catch { return null; }
}
exports.sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
exports.optional = async (req, res, next) => { req.user = await load(req); next(); };
exports.protect = async (req, res, next) => {
  req.user = await load(req);
  req.user ? next() : res.status(401).json({ error: 'Please sign in' });
};
exports.admin = (req, res, next) => isAdmin(req.user) ? next() : res.status(403).json({ error: 'Admin access required' });
