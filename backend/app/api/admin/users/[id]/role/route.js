const connectDB = require('../../../../../../lib/mongodb');
const { protect, requireAdmin } = require('../../../../../../lib/auth');
const { json, error, parseBody } = require('../../../../../../lib/helpers');

export async function PUT(req, { params }) {
  try {
    await connectDB();
    const { User } = require('../../../../../../models');
    const user = await protect(req);
    requireAdmin(user);
    const { id } = await params;
    const body = await parseBody(req);
    if (!['user', 'admin', 'superadmin'].includes(body.role)) return error('Invalid role');
    if (body.role === 'superadmin' && user.role !== 'superadmin') return error('Only a super admin can grant that role', 403);
    await User.findByIdAndUpdate(id, { role: body.role });
    return json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
