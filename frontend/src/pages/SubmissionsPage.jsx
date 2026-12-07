import { useEffect, useState } from 'react';
import { api, fmtDate } from '../services/api';
import AppShell from '../components/AppShell';
import { ErrorBox, Loading } from '../components/ui';
import { LuCircleAlert, LuCircleCheck, LuCircleX, LuClock, LuSend } from 'react-icons/lu';

const LANGUAGES = ['All', 'JavaScript', 'Java', 'Python', 'C++', 'C'];
const LANGUAGE_BADGES = {
  JavaScript: ['JS', 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300'],
  Java: ['Java', 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-300'],
  Python: ['Py', 'border-yellow-200 bg-yellow-50 text-blue-700 dark:border-yellow-900/50 dark:bg-yellow-950/30 dark:text-yellow-300'],
  'C++': ['C++', 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-indigo-300'],
  C: ['C', 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-300'],
};

export default function SubmissionsPage() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [language, setLanguage] = useState('All');

  useEffect(() => {
    api('/submissions/mine')
      .then((d) => setList(d.submissions))
      .catch((e) => setErr(e.message));
  }, []);

  const langCounts = (list || []).reduce((acc, s) => {
    acc[s.language] = (acc[s.language] || 0) + 1;
    return acc;
  }, {});
  const filteredList = (list || []).filter(
    (submission) => language === 'All' || submission.language?.toLowerCase() === language.toLowerCase()
  );

  return (
    <AppShell title="Submissions" wide>
      <div className="mb-6 flex items-center gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
          <LuSend size={20} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Submissions</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Your recent submissions and their status
          </p>
        </div>
      </div>

      <ErrorBox msg={err} />
      {!list && !err && <Loading />}
      {list && (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {LANGUAGES.map((name) => {
              const count = name === 'All'
                ? list.length
                : langCounts[name] || 0;
              const active = language === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setLanguage(name)}
                  aria-pressed={active}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? 'border-transparent bg-gradient-to-r from-yellow-400 via-lime-400 to-green-500 text-slate-900 shadow hover:brightness-95'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {name}
                  <span className={`text-xs ${active ? 'font-bold text-slate-900' : 'text-slate-400 dark:text-slate-500'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-800/50 dark:text-slate-500">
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
                {filteredList.map((s) => {
                  const accepted = s.verdict === 'Accepted';
                  const needsAttention = ['Time Limit Exceeded', 'Runtime Error'].includes(s.verdict);
                  const StatusIcon = accepted ? LuCircleCheck : needsAttention ? LuCircleAlert : LuCircleX;
                  const verdictStyle = accepted
                    ? 'border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-900/30 dark:bg-emerald-950/20 dark:text-emerald-400'
                    : needsAttention
                      ? 'border-amber-100 bg-amber-50 text-amber-700 dark:border-amber-900/30 dark:bg-amber-950/20 dark:text-amber-400'
                      : 'border-rose-100 bg-rose-50 text-rose-700 dark:border-rose-900/30 dark:bg-rose-950/20 dark:text-rose-400';
                  const [languageBadge, languageStyle] = LANGUAGE_BADGES[s.language] || [
                    s.language,
                    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
                  ];
                  return (
                  <tr key={s._id}>
                    <td className="td">
                      <details className="group">
                        <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-slate-900 dark:text-white">
                          <span className="text-xs text-slate-400 group-open:hidden">▸</span>
                          <span className="hidden text-xs text-slate-400 group-open:inline">▾</span>
                          {s.problem?.title || 'Deleted problem'}
                        </summary>
                        <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-navy p-3 text-xs text-slate-100">
                          {s.code}
                        </pre>
                      </details>
                    </td>
                    <td className="td">{s.contest?.name || 'Practice'}</td>
                    <td className="td">
                      <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold ${languageStyle}`}>
                        {languageBadge}
                      </span>
                    </td>
                    <td className="td">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${verdictStyle}`}>
                        <StatusIcon size={14} />
                        {s.verdict}
                      </span>
                    </td>
                    <td className="td">{s.timeMs ?? '—'} ms</td>
                    <td className="td">{s.memoryKb ?? '—'} KB</td>
                    <td className="td whitespace-nowrap text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <LuClock size={14} className="text-slate-400" />
                        {fmtDate(s.createdAt)}
                      </span>
                    </td>
                  </tr>
                  );
                })}
                {!filteredList.length && (
                  <tr>
                    <td className="td text-slate-500 dark:text-slate-400" colSpan={7}>
                      {list.length ? 'No submissions for this language.' : 'No submissions yet.'}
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
