'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import AppShell from '@/components/AppShell';
import ContestCard from '@/components/ContestCard';
import { Bar, ErrorBox, Loading, Stat, VerdictBadge } from '@/components/ui';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [contests, setContests] = useState([]);
  const [top, setTop] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    Promise.all([api('/users/me/stats'), api('/contests'), api('/leaderboard')])
      .then(([a, b, c]) => { setS(a); setContests(b.contests.filter((x) => ['ongoing', 'registration', 'upcoming'].includes(x.phase)).slice(0, 3)); setTop(c.rows.slice(0, 5)); })
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <AppShell title="Dashboard">
      <ErrorBox msg={err} />
      {!s && !err && <Loading />}
      {s && (
        <div className="space-y-6">
          <div><h2 className="text-2xl font-bold">Welcome back, {s.user.name} 👋</h2><p className="text-slate-500">Ready to conquer today&apos;s challenge?</p></div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Problems solved" value={s.solvedCount} pct={Math.min(100, s.solvedCount * 2)} />
            <Stat label="Score" value={s.score} />
            <Stat label="Global rank" value={s.rank ? `#${s.rank}` : '—'} />
            <Stat label="Acceptance" value={`${s.acceptance}%`} pct={s.acceptance} />
            <Stat label="Contests attended" value={s.attended} />
            <Stat label="Day streak 🔥" value={s.streak} />
            <Stat label="Submissions" value={s.submissions} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card lg:col-span-2">
              <h3 className="mb-3 font-bold">Weekly activity · {s.weekly.reduce((a, d) => a + d.count, 0)} submissions</h3>
              <div className="flex h-36 items-end gap-2">
                {s.weekly.map((d) => (
                  <div key={d.day} className="flex h-full flex-1 flex-col justify-end text-center">
                    <div className="text-xs font-semibold">{d.count}</div>
                    <div className="rounded-t-md bg-gradient-to-t from-green-500 via-lime-400 to-yellow-400" style={{ height: `${Math.max(4, d.count * 12)}%` }} />
                    <div className="mt-1 text-xs text-slate-500">{d.day}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="mb-3 font-bold">Top coders</h3>
              {top.map((r) => (<div key={r.userId} className="flex justify-between border-b border-slate-100 py-2 text-sm"><span>{['🥇', '🥈', '🥉'][r.rank - 1] || r.rank} <b>{r.name}</b></span><span className="text-slate-500">{r.score}</span></div>))}
              {!top.length && <p className="text-sm text-slate-500">No ranked coders yet. Solve a problem!</p>}
              <Link href="/leaderboard" className="mt-3 inline-block text-sm font-semibold text-green-700">Full leaderboard →</Link>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card">
              <h3 className="mb-3 font-bold">By difficulty</h3>
              {['Easy', 'Medium', 'Hard', 'Expert'].map((d) => s.byDifficulty[d] && (
                <div key={d} className="mb-3"><div className="flex justify-between text-sm"><span>{d}</span><span className="text-slate-500">{s.byDifficulty[d].solved}/{s.byDifficulty[d].total}</span></div><Bar value={s.byDifficulty[d].solved} max={s.byDifficulty[d].total} /></div>
              ))}
            </div>
            <div className="card lg:col-span-2">
              <h3 className="mb-3 font-bold">Achievements</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {s.achievements.map((a) => (<div key={a.key} className={`rounded-xl border p-3 text-center ${a.earned ? 'border-green-300 bg-green-50' : 'border-slate-200 opacity-50 grayscale'}`}><div className="text-sm font-semibold">{a.title}</div><div className="text-xs text-slate-500">{a.desc}</div></div>))}
              </div>
            </div>
          </div>
          <div><h3 className="mb-3 font-bold">Contests</h3><div className="grid gap-4 md:grid-cols-3">{contests.map((c) => <ContestCard key={c._id} c={c} />)}{!contests.length && <p className="text-sm text-slate-500">No upcoming contests.</p>}</div></div>
          <div className="card overflow-x-auto">
            <h3 className="mb-3 font-bold">Recent submissions</h3>
            <table className="w-full"><tbody>
              {s.recent.map((r) => (<tr key={r._id}><td className="td">{r.slug ? <Link className="font-semibold hover:underline" href={`/problems/${r.slug}`}>{r.title}</Link> : '—'}</td><td className="td">{r.language}</td><td className="td"><VerdictBadge v={r.verdict} /></td></tr>))}
              {!s.recent.length && <tr><td className="td text-slate-500">No submissions yet.</td></tr>}
            </tbody></table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
