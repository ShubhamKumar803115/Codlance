import { useEffect, useState } from 'react';
import { api, fmtDate } from '../services/api';
import AppShell from '../components/AppShell';
import { ErrorBox, Loading, Pill, VerdictBadge } from '../components/ui';

const LANG_COLORS = {
  C: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  'C++': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
  Python: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  Java: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  JavaScript: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
};

export default function SubmissionsPage() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/submissions/mine')
      .then((d) => setList(d.submissions))
      .catch((e) => setErr(e.message));
  }, []);

  const langCounts = (list || []).reduce((acc, s) => {
    acc[s.language] = (acc[s.language] || 0) + 1;
    return acc;
  }, {});

  return (
    <AppShell title="Submissions">
      <ErrorBox msg={err} />
      {!list && !err && <Loading />}
      {list && (
        <>
          {/* Language-wise submission count */}
          <div className="mb-6">
            <h3 className="mb-3 text-lg font-bold dark:text-white">Submissions by Language</h3>
            <div className="flex flex-wrap gap-3">
              {Object.entries(langCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([lang, count]) => (
                  <div
                    key={lang}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 shadow-sm ${
                      LANG_COLORS[lang] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-lg font-bold">{count}</span>
                    <span className="text-sm font-semibold">{lang}</span>
                  </div>
                ))}
              {Object.keys(langCounts).length === 0 && (
                <p className="text-sm text-slate-500 dark:text-slate-400">No submissions yet.</p>
              )}
            </div>
          </div>

          <div className="card overflow-x-auto p-0">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="th">Problem</th>
                  <th className="th">Contest</th>
                  <th className="th">Language</th>
                  <th className="th">Verdict</th>
                  <th className="th">Time</th>
                  <th className="th">Memory</th>
                  <th className="th">When</th>
                </tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s._id}>
                    <td className="td">
                      <details>
                        <summary className="cursor-pointer font-semibold dark:text-white">
                          {s.problem?.title || 'Deleted problem'}
                        </summary>
                        <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-navy p-3 text-xs text-slate-100">
                          {s.code}
                        </pre>
                      </details>
                    </td>
                    <td className="td">{s.contest?.name || 'Practice'}</td>
                    <td className="td">
                      <Pill cls={LANG_COLORS[s.language] || 'bg-slate-100 text-slate-700'}>{s.language}</Pill>
                    </td>
                    <td className="td">
                      <VerdictBadge v={s.verdict} />
                    </td>
                    <td className="td">{s.timeMs ?? '—'} ms</td>
                    <td className="td">{s.memoryKb ?? '—'} KB</td>
                    <td className="td text-slate-500 dark:text-slate-400">{fmtDate(s.createdAt)}</td>
                  </tr>
                ))}
                {!list.length && (
                  <tr>
                    <td className="td text-slate-500" colSpan={7}>
                      No submissions yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AppShell>
  );
}
