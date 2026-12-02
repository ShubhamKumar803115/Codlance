import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import ContestCard from '../components/ContestCard';
import { Bar, DiffBadge, ErrorBox, Loading, Stat, VerdictBadge } from '../components/ui';

export default function DashboardPage() {
  const [s, setS] = useState(null);
  const [contests, setContests] = useState([]);
  const [top, setTop] = useState([]);
  const [err, setErr] = useState('');
  const [showSolved, setShowSolved] = useState(false);
  const [solvedList, setSolvedList] = useState(null);

  useEffect(() => {
    Promise.all([api('/users/me/stats'), api('/contests'), api('/leaderboard')])
      .then(([a, b, c]) => {
        setS(a);
        setContests(b.contests.filter((x) => ['ongoing', 'registration', 'upcoming'].includes(x.phase)).slice(0, 3));
        setTop(c.rows.slice(0, 5));
      })
      .catch((e) => setErr(e.message));
  }, []);

  // Load solved problems list when user clicks "Problems solved"
  const loadSolved = async () => {
    if (showSolved) {
      setShowSolved(false);
      return;
    }
    setShowSolved(true);
    if (!solvedList) {
      try {
        const d = await api('/submissions/mine');
        // Build a map of unique accepted problems
        const map = new Map();
        d.submissions
          .filter((sub) => sub.verdict === 'Accepted' && sub.problem)
          .forEach((sub) => {
            if (!map.has(sub.problem._id)) {
              map.set(sub.problem._id, {
                _id: sub.problem._id,
                title: sub.problem.title,
                slug: sub.problem.slug,
                difficulty: sub.problem.difficulty,
              });
            }
          });
        setSolvedList([...map.values()]);
      } catch {
        setSolvedList([]);
      }
    }
  };

  return (
    <AppShell title="Dashboard">
      <ErrorBox msg={err} />
      {!s && !err && <Loading />}
      {s && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold dark:text-white">Welcome back, {s.user.name} 👋</h2>
            <p className="text-slate-500 dark:text-slate-400">Ready to conquer today's challenge?</p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {/* Clickable "Problems solved" stat */}
            <button onClick={loadSolved} className="text-left">
              <Stat label="Problems solved ▾" value={s.solvedCount} pct={Math.min(100, s.solvedCount * 2)} />
            </button>
            <Stat label="Score" value={s.score} />
            <Stat label="Global rank" value={s.rank ? `#${s.rank}` : '—'} />
            <Stat label="Acceptance" value={`${s.acceptance}%`} pct={s.acceptance} />
            <Stat label="Contests attended" value={s.attended} />
            <Stat label="Day streak 🔥" value={s.streak} />
            <Stat label="Submissions" value={s.submissions} />
          </div>

          {/* Solved problems expandable list */}
          {showSolved && (
            <div className="card">
              <h3 className="mb-3 font-bold dark:text-white">
                ✅ Problems you solved ({solvedList ? solvedList.length : '…'})
              </h3>
              {!solvedList && <Loading />}
              {solvedList && solvedList.length === 0 && (
                <p className="text-sm text-slate-500 dark:text-slate-400">No problems solved yet. Start practicing!</p>
              )}
              {solvedList && solvedList.length > 0 && (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {solvedList.map((p) => (
                    <Link
                      key={p._id}
                      to={`/problems/${p.slug}`}
                      className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold transition hover:bg-green-100 hover:shadow dark:border-green-800 dark:bg-green-900/30 dark:text-green-200 dark:hover:bg-green-900/50"
                    >
                      <span>✅ {p.title}</span>
                      <DiffBadge d={p.difficulty} />
                    </Link>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Click any problem to open it and practice again.</p>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card lg:col-span-2">
              <h3 className="mb-3 font-bold dark:text-white">Weekly activity · {s.weekly.reduce((a, d) => a + d.count, 0)} submissions</h3>
              <div className="flex h-36 items-end gap-2">
                {s.weekly.map((d) => (
                  <div key={d.day} className="flex h-full flex-1 flex-col justify-end text-center">
                    <div className="text-xs font-semibold dark:text-slate-200">{d.count}</div>
                    <div
                      className="rounded-t-md bg-gradient-to-t from-green-500 via-lime-400 to-yellow-400"
                      style={{ height: `${Math.max(4, d.count * 12)}%` }}
                    />
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{d.day}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="mb-3 font-bold dark:text-white">Top coders</h3>
              {top.map((r) => (
                <div key={r.userId} className="flex justify-between border-b border-slate-100 py-2 text-sm dark:border-slate-700">
                  <span className="dark:text-slate-200">
                    {['🥇', '🥈', '🥉'][r.rank - 1] || r.rank} <b>{r.name}</b>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{r.score}</span>
                </div>
              ))}
              {!top.length && <p className="text-sm text-slate-500 dark:text-slate-400">No ranked coders yet. Solve a problem!</p>}
              <Link to="/leaderboard" className="mt-3 inline-block text-sm font-semibold text-green-700 dark:text-green-400">
                Full leaderboard →
              </Link>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card">
              <h3 className="mb-3 font-bold dark:text-white">By difficulty</h3>
              {['Easy', 'Medium', 'Hard', 'Expert'].map(
                (d) =>
                  s.byDifficulty[d] && (
                    <div key={d} className="mb-3">
                      <div className="flex justify-between text-sm">
                        <span className="dark:text-slate-200">{d}</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {s.byDifficulty[d].solved}/{s.byDifficulty[d].total}
                        </span>
                      </div>
                      <Bar value={s.byDifficulty[d].solved} max={s.byDifficulty[d].total} />
                    </div>
                  )
              )}
            </div>
            <div className="card lg:col-span-2">
              <h3 className="mb-3 font-bold dark:text-white">Achievements</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {s.achievements.map((a) => (
                  <div
                    key={a.key}
                    className={`rounded-xl border p-3 text-center ${
                      a.earned
                        ? 'border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-900/30'
                        : 'border-slate-200 opacity-50 grayscale dark:border-slate-700'
                    }`}
                  >
                    <div className="text-sm font-semibold dark:text-slate-200">{a.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{a.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div>
            <h3 className="mb-3 font-bold dark:text-white">Contests</h3>
            <div className="grid gap-4 md:grid-cols-3">
              {contests.map((c) => (
                <ContestCard key={c._id} c={c} />
              ))}
              {!contests.length && <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming contests.</p>}
            </div>
          </div>
          <div className="card overflow-x-auto">
            <h3 className="mb-3 font-bold dark:text-white">Recent submissions</h3>
            <table className="w-full">
              <tbody>
                {s.recent.map((r) => (
                  <tr key={r._id}>
                    <td className="td">
                      <Link className="font-semibold hover:underline dark:text-green-400" to={`/problems/${r.slug}`}>
                        {r.title || '—'}
                      </Link>
                    </td>
                    <td className="td dark:text-slate-300">{r.language}</td>
                    <td className="td">
                      <VerdictBadge v={r.verdict} />
                    </td>
                  </tr>
                ))}
                {!s.recent.length && (
                  <tr>
                    <td className="td text-slate-500 dark:text-slate-400">No submissions yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
