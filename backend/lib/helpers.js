// Shared utilities — same logic as the Express backend
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const POINTS = { Easy: 100, Medium: 200, Hard: 300, Expert: 500 };

// Contest phase computed from SERVER time
const phase = (c, now = Date.now()) => {
  if (c.status !== 'published') return c.status;
  const s = +new Date(c.startTime), e = +new Date(c.endTime), r = +new Date(c.registrationDeadline || c.startTime);
  if (now >= e) return 'completed';
  if (now >= s) return 'ongoing';
  return now < r ? 'registration' : 'upcoming';
};

// JSON response helper
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// Error response helper
function error(msg, status = 400) {
  return json({ error: msg }, status);
}

// Parse JSON body from request
async function parseBody(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

// Get query params from request URL
function getParams(req) {
  const url = new URL(req.url);
  const params = {};
  url.searchParams.forEach((v, k) => { params[k] = v; });
  return params;
}

module.exports = { slugify, esc, POINTS, phase, json, error, parseBody, getParams };

