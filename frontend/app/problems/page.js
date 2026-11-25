'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import AppShell from '@/components/AppShell';
import { DiffBadge, ErrorBox, Loading, Pill } from '@/components/ui';

const TOPICS = ['Trees', 'Graphs', 'Dynamic', 'Arrays', 'Strings', 'Math'];

function List() {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get('q') || '');
  const [diff, setDiff] = useState('');
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => setQ(sp.get('q') || ''), [sp]);
  useEffect(() => {
    const t = setTimeout(() => {
      const qs = new URLSearchParams(); if (q) qs.set('q', q); if (diff) qs.set('difficulty', diff);
      api(`/problems?${qs}`).then((d) => setList(d.problems)).catch((e) => setErr(e.message));
    }, 200);
    return () => clearTimeout(t);
  }, [q, diff]);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {['', 'Easy', 'Medium', 'Hard', 'Expert'].map((d) => (<button key={d} onClick={() => setDiff(d)} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${diff === d ? 'border-navy bg-navy text-white' : 'border-slate-200 bg-white'}`}>{d || 'All'}</button>))}
        {TOPICS.map((t) => (<button key={t} onClick={() => setQ(t)} className="rounded-full border border-dashed border-slate-300 bg-white px-3 py-1.5 text-sm">#{t}</button>))}
        <input className="input ml-auto max-w-xs" placeholder="Search problems…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <ErrorBox msg={err} />
      {!list && !err && <Loading />}
      {list && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full"><thead><tr><th className="th">Title</th><th className="th">Topics</th><th className="th">Difficulty</th><th className="th">Points</th><th className="th" /></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id} className="hover:bg-yellow-50">
                  <td className="td"><Link href={`/problems/${p.slug}`} className="font-semibold hover:underline">{p.title}</Link></td>
                  <td className="td">{(p.topics|| []).map((t) => <Pill key={t}>{t}</Pill>)}</td>
                  <td className="td"><DiffBadge d={p.difficulty} /></td><td className="td">{p.points}</td>
                  <td className="td">{p.solved && <span className="font-bold text-green-600">✔ Solved</span>}</td>
                </tr>
              ))}
              {!list.length && <tr><td className="td text-slate-500" colSpan={5}>No problems match your search.</td></tr>}
            </tbody></table>
        </div>
      )}
    </>
  );
}

export default function ProblemsPage() {
  return <AppShell title="Problems"><Suspense fallback={<Loading />}><List /></Suspense></AppShell>;
}
