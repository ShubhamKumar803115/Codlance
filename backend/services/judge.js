// Runs code on Judge0 (sandboxed). Never executes user code inside Node.
const LANG = { C: 50, 'C++': 54, Python: 71, Java: 62, JavaScript: 63 };
const base = () => (process.env.JUDGE0_URL || 'https://ce.judge0.com').replace(/\/+$/, '');
// const headers = () => {
//   const h = { 'Content-Type': 'application/json' };
//   if (process.env.JUDGE0_KEY) { h['X-RapidAPI-Key'] = process.env.JUDGE0_KEY; h['X-RapidAPI-Host'] = new URL(base()).host; }
//   return h;
// };
// const norm = (s) => String(s || '').trim().split('\n').map((l) => l.trimEnd()).join('\n');
// const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// async function exec(language, code, stdin, timeLimit, memMb) {
//   const r = await fetch(base() + '/submissions?base64_encoded=false', {
//     method: 'POST', headers: headers(),
//     body: JSON.stringify({ source_code: code, language_id: LANG[language], stdin, cpu_time_limit: timeLimit, memory_limit: memMb * 1024 }),
//   });
//   const d = await r.json().catch(() => ({}));
//   if (!d.token) throw new Error(d.error || 'Judge0 rejected the submission');
const headers = () => {
  const h = { 'Content-Type': 'application/json' };
  if (process.env.JUDGE0_KEY) {
    if (base().includes('rapidapi.com')) {
      h['X-RapidAPI-Key'] = process.env.JUDGE0_KEY;
      h['X-RapidAPI-Host'] = new URL(base()).host;
    } else {
      h['X-Auth-Token'] = process.env.JUDGE0_KEY;
    }
  }
  return h;
};
const norm = (s) => String(s || '').trim().split('\n').map((l) => l.trimEnd()).join('\n');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function exec(language, code, stdin, timeLimit, memMb) {
  const r = await fetch(base() + '/submissions?base64_encoded=false', {
    method: 'POST', headers: headers(),
    body: JSON.stringify({
      source_code: code,
      language_id: LANG[language],
      stdin,
      cpu_time_limit: Math.min(Number(timeLimit) || 2, 5),
      memory_limit: Math.min((Number(memMb) || 128) * 1024, 128000),
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.token) throw new Error(d.error || d.message || `Judge0 HTTP ${r.status}`);
  for (let i = 0; i < 40; i++) {
    await sleep(500);
    const g = await (await fetch(`${base()}/submissions/${d.token}?base64_encoded=false`, { headers: headers() })).json();
    if (g.status && g.status.id > 2) return g;
  }
  throw new Error('Judge0 timed out');
}

// tests: [{input, output, hidden}] -> real verdict from the first failing test.
async function judge(problem, language, code, tests, reveal) {
  let timeMs = 0, memoryKb = 0;
  for (let i = 0; i < tests.length; i++) {
    const t = tests[i];
    const g = await exec(language, code, t.input, problem.timeLimit, problem.memoryLimit);
    timeMs = Math.max(timeMs, Math.round((parseFloat(g.time) || 0) * 1000));
    memoryKb = Math.max(memoryKb, g.memory || 0);
    const id = g.status.id;
    const fail = (verdict, extra = {}) => ({ verdict, timeMs, memoryKb, passed: i, total: tests.length, failedTest: i + 1, ...extra });
    if (id === 6) return fail('Compilation Error', { message: g.compile_output });
    if (id === 5) return fail('Time Limit Exceeded');
    if (id === 13 || id === 14) return fail('Internal Error', { message: g.message || g.status.description });
    if (id !== 3) return fail(memoryKb > problem.memoryLimit * 1024 ? 'Memory Limit Exceeded' : 'Runtime Error', { message: g.stderr || g.status.description });
    if (norm(g.stdout) !== norm(t.output)) {
      return fail('Wrong Answer', reveal && !t.hidden ? { input: t.input, expected: t.output, got: g.stdout } : {});
    }
  }
  return { verdict: 'Accepted', timeMs, memoryKb, passed: tests.length, total: tests.length };
}
module.exports = { judge, LANG };
