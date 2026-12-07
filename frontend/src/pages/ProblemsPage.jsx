import { Link, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import { DiffBadge, ErrorBox, Loading, Pill } from '../components/ui';
import { LuSearch } from 'react-icons/lu';

const TOPICS = ['Trees', 'Graphs', 'Dynamic', 'Arrays', 'Strings', 'Math'];

function ProblemsList() {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [diff, setDiff] = useState('');
  const [topic, setTopic] = useState('');
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    setQ(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const t = setTimeout(() => {
      const qs = new URLSearchParams();
      if (q) qs.set('q', q);
      if (diff) qs.set('difficulty', diff);
      if (topic) qs.set('topic', topic);
      api(`/problems?${qs}`)
        .then((d) => {
          setList(d.problems);
          setErr('');
        })
        .catch((e) => setErr(e.message));
    }, 200);
    return () => clearTimeout(t);
  }, [q, diff, topic]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col items-stretch gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          aria-label="Filter by topic"
          className="min-w-[140px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="">Topic: All</option>
          {TOPICS.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>

        <div className="relative flex-1">
          <LuSearch
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm dark:border-slate-700 dark:bg-slate-900/60 focus:bg-white dark:focus:bg-slate-900"
            placeholder="Search problems..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <select
          value={diff}
          onChange={(e) => setDiff(e.target.value)}
          aria-label="Filter by difficulty"
          className="min-w-[160px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="">Difficulty: All</option>
          {['Easy', 'Medium', 'Hard', 'Expert'].map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      {err && <div className="p-4"><ErrorBox msg={err} /></div>}
      {!list && !err && <Loading />}
      {list && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-800/50">
              <tr>
                <th className="px-3 py-3 text-left">Title</th>
                <th className="px-3 py-3 text-left">Topics</th>
                <th className="px-3 py-3 text-left">Difficulty</th>
                <th className="px-3 py-3 text-left">Points</th>
                <th className="px-3 py-3 text-left">✓ Solved</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id} className="hover:bg-yellow-50 dark:hover:bg-yellow-950/20">
                  <td className="td">
                    <Link to={`/problems/${p.slug}`} className="font-semibold hover:underline dark:text-green-400">
                      {p.title}
                    </Link>
                  </td>
                  <td className="td">
                    {(p.topics || []).map((t) => (
                      <Pill key={t}>{t}</Pill>
                    ))}
                  </td>
                  <td className="td">
                    <DiffBadge d={p.difficulty} />
                  </td>
                  <td className="td">{p.points}</td>
                  <td className="td">
                    {p.solved && <span className="font-bold text-green-600 dark:text-green-400">✔ Solved</span>}
                  </td>
                </tr>
              ))}
              {!list.length && (
                <tr>
                  <td className="td text-slate-500" colSpan={5}>
                    No problems match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ProblemsPage() {
  return (
    <AppShell title="Problems">
      <ProblemsList />
    </AppShell>
  );
}
