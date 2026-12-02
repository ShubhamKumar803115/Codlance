const { json } = require('../../../lib/helpers');
export async function GET() { return json({ now: Date.now() }); }
