'use client';
import { useEffect, useState } from 'react';
import { api, fmtDate } from '@/lib/api';
import AppShell from '@/components/AppShell';
import { ErrorBox, Loading, VerdictBadge } from '@/components/ui';

export default function SubmissionsPage() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/submissions/mine').then((d) => setList(d.submissions)).catch((e) => setErr(e.message)); }, []);
  return (
    <AppShell title="Submissions">
      <ErrorBox msg={err} />
      {!list && !err && <Loading />}
      {list && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full"><thead><tr><th className="th">Problem</th><th className="th">Contest</th><th className="th">Language</th><th className="th">Verdict</th><th className="th">Time</th><th className="th">Memory</th><th className="th">When</th></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s._id}>
                  <td className="td"><details><summary className="cursor-pointer font-semibold">{s.problem?.title || 'Deleted problem'}</summary><pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-navy p-3 text-xs text-slate-100">{s.code}</pre></details></td>
                  <td className="td">{s.contest?.name || 'Practice'}</td><td className="td">{s.language}</td><td className="td"><VerdictBadge v={s.verdict} /></td>
                  <td className="td">{s.timeMs ?? '—'} ms</td><td className="td">{s.memoryKb ?? '—'} KB</td><td className="td text-slate-500">{fmtDate(s.createdAt)}</td>
                </tr>
              ))}
              {!list.length && <tr><td className="td text-slate-500" colSpan={7}>No submissions yet.</td></tr>}
            </tbody></table>
        </div>
      )}
    </AppShell>
  );
}
