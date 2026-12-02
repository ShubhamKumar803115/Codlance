import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import ContestCard from '../components/ContestCard';
import { ErrorBox, Loading } from '../components/ui';

const TABS = [
  ['all', 'All'],
  ['ongoing', 'Live'],
  ['registration', 'Registration open'],
  ['upcoming', 'Upcoming'],
  ['completed', 'Completed'],
];

export default function ContestsPage() {
  const [list, setList] = useState(null);
  const [tab, setTab] = useState('all');
  const [err, setErr] = useState('');

  useEffect(() => {
    const load = () =>
      api('/contests')
        .then((d) => setList(d.contests))
        .catch((e) => setErr(e.message));
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, []);

  const shown = (list || []).filter((c) => tab === 'all' || c.phase === tab);

  return (
    <AppShell title="Contests">
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map(([k, l]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
              tab === k
                ? 'border-navy bg-navy text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      <ErrorBox msg={err} />
      {!list && !err && <Loading />}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <ContestCard key={c._id} c={c} />
        ))}
      </div>
      {list && !shown.length && <p className="text-slate-500 dark:text-slate-400">No contests in this category.</p>}
    </AppShell>
  );
}
