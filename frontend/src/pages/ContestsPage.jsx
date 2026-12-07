import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import ContestCard from '../components/ContestCard';
import { ErrorBox, Loading } from '../components/ui';
import { LuSearch } from 'react-icons/lu';

export default function ContestsPage() {
  const [list, setList] = useState(null);
  const [status, setStatus] = useState('all');
  const [level, setLevel] = useState('');
  const [paymentType, setPaymentType] = useState('all');
  const [query, setQuery] = useState('');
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

  const normalizedQuery = query.trim().toLowerCase();
  const shown = (list || []).filter((contest) => {
    const matchesStatus = status === 'all' || contest.phase === status;
    const contestLevel = contest.difficulty || contest.level || contest.category;
    const matchesLevel = !level || contestLevel === level;
    const paid = contest.isPaid && Number(contest.entryFee) > 0;
    const matchesPayment = paymentType === 'all' || (paymentType === 'paid' ? paid : !paid);
    const title = String(contest.title || contest.name || '').toLowerCase();
    const description = String(contest.description || '').toLowerCase();
    const matchesQuery = !normalizedQuery || title.includes(normalizedQuery) || description.includes(normalizedQuery);
    return matchesStatus && matchesLevel && matchesPayment && matchesQuery;
  });

  return (
    <AppShell title="Contests">
      <div className="mb-6 flex flex-col items-stretch gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter contests by status"
          className="min-w-[175px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">Status: All</option>
          <option value="ongoing">Live</option>
          <option value="registration">Registration open</option>
          <option value="upcoming">Upcoming</option>
          <option value="completed">Completed</option>
        </select>

        <div className="relative flex-1">
          <LuSearch
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contests..."
            aria-label="Search contests"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm dark:border-slate-700 dark:bg-slate-900/60 focus:bg-white dark:focus:bg-slate-900"
          />
        </div>

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          aria-label="Filter contests by level"
          className="min-w-[160px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="">Level: All</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          value={paymentType}
          onChange={(e) => setPaymentType(e.target.value)}
          aria-label="Filter contests by price"
          className="min-w-[140px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">Free / Paid: All</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>
      </div>
      <ErrorBox msg={err} />
      {!list && !err && <Loading />}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((c) => (
          <ContestCard key={c._id} c={c} />
        ))}
      </div>
      {list && !shown.length && <p className="text-slate-500 dark:text-slate-400">No contests match these filters.</p>}
    </AppShell>
  );
}
