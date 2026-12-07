import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import ContestCard from '../components/ContestCard';
import { DiffBadge, ErrorBox, Loading } from '../components/ui';
import {
  LuChartNoAxesColumn,
  LuCalendar,
  LuCircleCheck,
  LuFlame,
  LuGem,
  LuGitBranch,
  LuGlobe,
  LuMedal,
  LuPercent,
  LuRocket,
  LuSend,
  LuStar,
  LuSwords,
  LuTrophy,
  LuChartPie,
} from 'react-icons/lu';

const ACHIEVEMENT_ICONS = {
  first: LuRocket,
  ten: LuTrophy,
  trees: LuGitBranch,
  hard: LuGem,
  contest: LuSwords,
  streak: LuFlame,
};

const DIFFICULTY_COLORS = {
  Easy: 'bg-green-500',
  Medium: 'bg-amber-400',
  Hard: 'bg-rose-500',
  Expert: 'bg-purple-500',
};

export default function DashboardPage() {
  const [s, setS] = useState(null);
  const [contests, setContests] = useState([]);
  const [top, setTop] = useState([]);
  const [err, setErr] = useState('');
  const [showSolved, setShowSolved] = useState(false);
  const [solvedList, setSolvedList] = useState(null);
  const [solvedLoading, setSolvedLoading] = useState(false);
  const [range, setRange] = useState('1W');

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
      setSolvedLoading(true);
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
      } finally {
        setSolvedLoading(false);
      }
    }
  };

  const activityData = range === '1M'
    ? s?.monthly || s?.weekly || []
    : range === '3M'
      ? s?.quarterly || s?.weekly || []
      : s?.weekly || [];
  const activityTitle = range === '1M'
    ? 'Monthly activity'
    : range === '3M'
      ? '3-Month activity'
      : 'Weekly activity';
  const rangeTotal = activityData.reduce((total, item) => total + item.count, 0);
  const maxActivity = Math.max(1, ...activityData.map((item) => item.count));

  return (
    <AppShell title="Dashboard" wide>
      <ErrorBox msg={err} />
      {!s && !err && <Loading />}
      {s && (
        <div className="space-y-6">
          <section className="flex items-center justify-between overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 via-white to-emerald-50/40 p-6 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Welcome back, {s.user.name} 👋
              </h2>
              <p className="mt-1 text-slate-500 dark:text-slate-400">
                Ready to conquer today's challenge?
              </p>
            </div>
            <span aria-hidden="true" className="select-none text-5xl font-black text-slate-200/80 dark:text-slate-800">
              &lt;/&gt;
            </span>
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              onClick={loadSolved}
              aria-expanded={showSolved}
              className="card flex min-w-0 items-center gap-3 text-left transition hover:border-green-300 dark:hover:border-green-700"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300">
                <LuCircleCheck size={21} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-bold text-slate-900 dark:text-white">{s.solvedCount}</span>
                <span className="block text-sm text-slate-500 dark:text-slate-400">Problems solved</span>
              </span>
              <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-300">
                {s.solvedCount}/{Object.values(s.byDifficulty).reduce((total, item) => total + item.total, 0)}
              </span>
            </button>

            <div className="card flex min-w-0 items-center gap-3 bg-amber-50/40 dark:bg-amber-950/10">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300">
                <LuTrophy size={21} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{s.score}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Score</div>
              </div>
            </div>

            <div className="card flex min-w-0 items-center gap-3 bg-indigo-50/40 dark:bg-indigo-950/10">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                <LuGlobe size={21} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{s.rank ? `#${s.rank}` : '—'}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Global rank</div>
              </div>
            </div>

            <div className="card flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                <LuPercent size={21} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{s.acceptance}%</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Acceptance</div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {s.submissions} subs
              </span>
            </div>
          </div>

          {/* Solved problems expandable list */}
          {showSolved && (
            <div className="card">
              <h3 className="mb-3 font-bold text-slate-900 dark:text-white">
                Problems you solved ({solvedList ? solvedList.length : '…'})
              </h3>
              {solvedLoading && !solvedList && <Loading />}
              {solvedList && solvedList.length === 0 && (
                <p className="text-sm text-slate-500 dark:text-slate-400">No problems solved yet. Start practicing!</p>
              )}
              {solvedList && solvedList.length > 0 && (
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {solvedList.map((p) => (
                    <Link
                      key={p._id}
                      to={`/problems/${p.slug}`}
                      className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-100 hover:shadow dark:border-green-800 dark:bg-green-900/30 dark:text-green-200 dark:hover:bg-green-900/50"
                    >
                      <span>{p.title}</span>
                      <DiffBadge d={p.difficulty} />
                    </Link>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Click any problem to open it and practice again.</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="card lg:col-span-2">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <LuChartNoAxesColumn size={18} className="text-emerald-500" />
                  {activityTitle} · {rangeTotal} submissions
                </h3>
                <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900" aria-label="Activity range">
                  {['1W', '1M', '3M'].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRange(option)}
                      aria-pressed={range === option}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        range === option
                          ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex h-40 items-end gap-2 sm:gap-4">
                {activityData.map((d) => (
                  <div key={d.day} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
                    <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{d.count}</div>
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-green-500 via-lime-400 to-yellow-400"
                      style={{ height: `${Math.max(6, (d.count / maxActivity) * 82)}%` }}
                    />
                    <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{d.day}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <LuTrophy size={18} className="text-amber-500" />
                Top coders
              </h3>
              <div>
                {top.map((r, index) => (
                  <div key={r.userId} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 text-sm last:border-0 dark:border-slate-700">
                    <span className="flex min-w-0 items-center gap-2 text-slate-700 dark:text-slate-200">
                      <span className="flex w-7 shrink-0 items-center gap-1 text-xs font-semibold text-slate-400">
                        {index < 3 && <LuMedal size={15} className={['text-amber-500', 'text-slate-400', 'text-orange-500'][index]} />}
                        {r.rank || index + 1}
                      </span>
                      <b className="truncate">{r.name}</b>
                    </span>
                    <span className="shrink-0 text-slate-500 dark:text-slate-400">{r.score}</span>
                  </div>
                ))}
              </div>
              {!top.length && <p className="text-sm text-slate-500 dark:text-slate-400">No ranked coders yet. Solve a problem!</p>}
              <Link to="/leaderboard" className="mt-4 inline-block text-sm font-semibold text-green-700 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300">
                Full leaderboard →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="card">
              <h3 className="mb-5 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <LuChartPie size={18} className="text-indigo-500" />
                By difficulty
              </h3>
              {['Easy', 'Medium', 'Hard', 'Expert'].map(
                (d) =>
                  s.byDifficulty[d] && (
                    <div key={d} className="mb-3">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-slate-700 dark:text-slate-200">{d}</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {s.byDifficulty[d].solved}/{s.byDifficulty[d].total}
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                        <div
                          className={`h-full rounded-full ${DIFFICULTY_COLORS[d]}`}
                          style={{ width: `${Math.min(100, (100 * s.byDifficulty[d].solved) / (s.byDifficulty[d].total || 1))}%` }}
                        />
                      </div>
                    </div>
                  )
              )}
            </div>
            <div className="card lg:col-span-2">
              <h3 className="mb-5 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <LuStar size={18} className="text-amber-500" />
                Achievements
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {s.achievements.map((a) => {
                  const Icon = ACHIEVEMENT_ICONS[a.key] || LuStar;
                  return (
                    <div
                      key={a.key}
                      className={`flex items-start gap-3 rounded-xl border p-3 ${
                        a.earned
                          ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/30'
                          : 'border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/60'
                      }`}
                    >
                      <span className={`mt-0.5 shrink-0 ${a.earned ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                        <Icon size={19} />
                      </span>
                      <div className="min-w-0">
                        <div className={`text-sm font-semibold ${a.earned ? 'text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}>
                          {a.title}
                        </div>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-5 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <LuCalendar size={19} className="text-emerald-500" />
              Upcoming / Live Contests
            </h3>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {contests.map((c) => (
                <ContestCard key={c._id} c={c} />
              ))}
              {!contests.length && (
                <div className="col-span-full flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500">
                  <LuCalendar size={22} />
                  <span>No upcoming contests.</span>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <LuSend size={18} className="text-emerald-500" />
                Recent submissions
              </h3>
              <Link
                to="/submissions"
                className="flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-600 transition-colors hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                View all →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left">
                <thead>
                  <tr>
                    <th className="pb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Problem
                    </th>
                    <th className="pb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Language
                    </th>
                    <th className="pb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {s.recent.map((r) => (
                  <tr key={r._id}>
                    <td className="py-3.5 pr-4">
                      <Link
                        className="cursor-pointer font-semibold text-slate-900 hover:text-emerald-600 dark:text-slate-100 dark:hover:text-emerald-400"
                        to={`/problems/${r.slug}`}
                      >
                        {r.title || '—'}
                      </Link>
                    </td>
                    <td className="py-3.5 pr-4 text-sm text-slate-500 dark:text-slate-400">{r.language}</td>
                    <td className="py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          r.verdict === 'Accepted'
                            ? 'border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-900/30 dark:bg-emerald-950/20 dark:text-emerald-400'
                            : 'border-rose-100 bg-rose-50 text-rose-700 dark:border-rose-900/30 dark:bg-rose-950/20 dark:text-rose-400'
                        }`}
                      >
                        {r.verdict}
                      </span>
                    </td>
                  </tr>
                ))}
                {!s.recent.length && (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-sm text-slate-400 dark:text-slate-500">
                      No submissions yet.
                    </td>
                  </tr>
                )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
