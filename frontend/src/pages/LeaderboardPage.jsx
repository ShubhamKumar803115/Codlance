import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import Board from '../components/Board';
import { ErrorBox, Loading } from '../components/ui';

export default function LeaderboardPage() {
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

  const shown = (rows || []).filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <AppShell title="Leaderboard">
      <div className="mb-4 flex flex-wrap gap-2">
        <select className="input max-w-xs" value={sel} onChange={(e) => setSel(e.target.value)}>
          <option value="global">Global ranking</option>
          {contests.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <input className="input max-w-xs" placeholder="Search user…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="self-center text-xs text-slate-500 dark:text-slate-400">Updates every 15 seconds</span>
      </div>
      <ErrorBox msg={err} />
      {!rows && !err && <Loading />}
      {rows && <Board rows={shown} contest={sel !== 'global'} />}
    </AppShell>
  );
}
