import { Link, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import { DiffBadge, ErrorBox, Loading, Pill } from '../components/ui';

const TOPICS = ['Trees', 'Graphs', 'Dynamic', 'Arrays', 'Strings', 'Math'];

function ProblemsList() {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [diff, setDiff] = useState('');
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
      api(`/problems?${qs}`)
        .then((d) => setList(d.problems))
        .catch((e) => setErr(e.message));
    }, 200);
    return () => clearTimeout(t);
  }, [q, diff]);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {['', 'Easy', 'Medium', 'Hard', 'Expert'].map((d) => (
          <button
            key={d}
            onClick={() => setDiff(d)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
              diff === d
                ? 'border-navy bg-navy text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {d || 'All'}
          </button>
        ))}
        {TOPICS.map((t) => (
          <button
            key={t}
            onClick={() => setQ(t)}
            className="rounded-full border border-dashed border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
          >
            #{t}
          </button>
        ))}
        <input
          className="input ml-auto max-w-xs"
          placeholder="Search problems…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <ErrorBox msg={err} />
      {!list && !err && <Loading />}
      {list && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Title</th>
                <th className="th">Topics</th>
                <th className="th">Difficulty</th>
                <th className="th">Points</th>
                <th className="th" />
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
    </>
  );
}

export default function ProblemsPage() {
  return (
    <AppShell title="Problems">
      <ProblemsList />
    </AppShell>
  );
}
