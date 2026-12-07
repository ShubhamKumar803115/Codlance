// Auth helpers for Next.js route handlers — replaces Express middleware
const jwt = require('jsonwebtoken');
const connectDB = require('./mongodb');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('Set JWT_SECRET in backend-nextjs/.env');

function sign(u) {
  return jwt.sign({ id: u._id }, JWT_SECRET, { expiresIn: '7d' });
}

// Load user from Authorization header (returns null if not authenticated)
async function loadUser(req) {
  const auth = req.headers.get ? req.headers.get('authorization') : req.headers?.authorization;
  const token = (auth || '').replace('Bearer ', '');
  if (!token) return null;
  try {
    await connectDB();
    const { User } = require('../models');
    const payload = jwt.verify(token, JWT_SECRET);
    return await User.findById(payload.id);
  } catch {
    return null;
  }
}

// Require authentication — returns user or throws Response
async function protect(req) {
  const user = await loadUser(req);
  if (!user) {
    throw new Response(JSON.stringify({ error: 'Please sign in' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  return user;
}

// Require admin role
function requireAdmin(user) {
  if (!user || !['admin', 'superadmin'].includes(user.role)) {
    throw new Response(JSON.stringify({ error: 'Admin access required' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
  }
}

function isAdmin(u) {
  return !!u && ['admin', 'superadmin'].includes(u.role);
}

function pub(u) {
  return { id: u._id, name: u.name, email: u.email, role: u.role };
}

module.exports = { sign, loadUser, protect, requireAdmin, isAdmin, pub };

