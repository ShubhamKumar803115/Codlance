const connectDB = require('../../../../lib/mongodb');
const { protect, pub } = require('../../../../lib/auth');
const { json, error } = require('../../../../lib/helpers');

export async function GET(req) {
  try {
    await connectDB();
    const user = await protect(req);
    return json({ user: pub(user) });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
