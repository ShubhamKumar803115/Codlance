import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import { ErrorBox, Loading } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { LuSearch } from 'react-icons/lu';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [contests, setContests] = useState([]);
  const [sel, setSel] = useState('global');
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/contests')
      .then((d) => setContests(d.contests.filter((c) => ['ongoing', 'completed'].includes(c.phase))))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const pull = () =>
      api(sel === 'global' ? '/leaderboard' : `/leaderboard/contest/${sel}`)
        .then((d) => setRows(d.rows))
        .catch((e) => setErr(e.message));
    setRows(null);
    pull();
    const t = setInterval(pull, 15000);
    return () => clearInterval(t);
  }, [sel]);

  const shown = (rows || []).filter((r) => String(r.name || '').toLowerCase().includes(q.toLowerCase()));
  const top = (rows || []).slice(0, 3);
  const podium = [
    { entry: top[1], place: 2 },
    { entry: top[0], place: 1 },
    { entry: top[2], place: 3 },
  ];
  const isContest = sel !== 'global';

  return (
    <AppShell title="Leaderboard" wide>
      <div className="mb-6 flex flex-col items-stretch gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <select
          className="min-w-[200px] rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          value={sel}
          onChange={(e) => setSel(e.target.value)}
        >
          <option value="global">Global ranking</option>
          {contests.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="relative w-full flex-1 sm:w-auto">
          <LuSearch
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900"
            placeholder="Search user..."
            aria-label="Search users"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>
      <ErrorBox msg={err} />
      {!rows && !err && <Loading />}
      {rows && (
        <>
          {top.length > 0 && (
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {podium.map(({ entry, place }) => {
                if (!entry) return <div key={`empty-${place}`} aria-hidden="true" />;
                const cardStyle = place === 1
                  ? 'border-amber-300 bg-gradient-to-br from-amber-50/90 via-yellow-50/60 to-white shadow-sm dark:border-amber-500/50 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900'
                  : place === 2
                    ? 'border-slate-200 bg-gradient-to-br from-slate-50 via-indigo-50/30 to-white dark:border-slate-800 dark:from-slate-900 dark:to-slate-900'
                    : 'border-slate-200 bg-gradient-to-br from-orange-50/50 via-rose-50/30 to-white dark:border-slate-800 dark:from-slate-900 dark:to-slate-900';
                const badgeStyle = place === 1
                  ? 'bg-amber-300/80 text-amber-950 dark:bg-amber-500/30 dark:text-amber-200'
                  : place === 2
                    ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    : 'bg-orange-200/80 text-orange-900 dark:bg-orange-900/40 dark:text-orange-200';
                return (
                  <div key={entry.userId} className={`flex items-center gap-4 rounded-2xl border p-5 transition-all ${cardStyle}`}>
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-extrabold ${badgeStyle}`}>
                      {place}
                    </span>
                    <div className="min-w-0">
                      <div className="break-words font-bold text-slate-900 dark:text-white">{entry.name}</div>
                      <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{entry.score} pts</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-800/50 dark:text-slate-500">
                  <tr>
                    <th className="th">Rank</th>
                    <th className="th">User</th>
                    <th className="th">Score</th>
                    <th className="th">Solved</th>
                    {isContest && <th className="th">Penalty</th>}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => {
                    const isCurrentUser = user && String(r.userId) === String(user.id || user._id);
                    const isHighlighted = isCurrentUser || r.rank === 1;
                    return (
                      <tr
                        key={r.userId}
                        className={`${isHighlighted ? 'bg-amber-50/70 dark:bg-amber-950/20' : ''} hover:bg-slate-50/70 dark:hover:bg-slate-800/40`}
                      >
                        <td className="td">{r.rank}</td>
                        <td className="td">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                                isHighlighted
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
                              }`}
                            >
                              {String(r.name || '?').trim().charAt(0).toUpperCase()}
                            </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</span>
                          </div>
                        </td>
                        <td className="td">{r.score}</td>
                        <td className="td">{r.solved}</td>
                        {isContest && <td className="td">{r.penalty} min</td>}
                      </tr>
                    );
                  })}
                  {!shown.length && (
                    <tr>
                      <td className="td text-slate-500 dark:text-slate-400" colSpan={isContest ? 5 : 4}>
                        No ranked users match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
