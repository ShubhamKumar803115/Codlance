const DIFF = { Easy: 'bg-green-100 text-green-700', Medium: 'bg-yellow-100 text-yellow-800', Hard: 'bg-orange-100 text-orange-700', Expert: 'bg-slate-900 text-yellow-300' };
const PHASE = {
  registration: ['Registration open', 'bg-yellow-100 text-yellow-800'], upcoming: ['Upcoming', 'bg-yellow-100 text-yellow-800'],
  ongoing: ['● Live', 'bg-green-100 text-green-700'], completed: ['Completed', 'bg-slate-100 text-slate-600'],
  draft: ['Draft', 'bg-slate-100 text-slate-600'], cancelled: ['Cancelled', 'bg-red-100 text-red-700'],
};
const VERDICT = (v) => (v === 'Accepted' ? 'bg-green-100 text-green-700' : v === 'Pending' ? 'bg-slate-100 text-slate-600' : 'bg-red-100 text-red-700');

export const Pill = ({ children, cls = 'bg-slate-100 text-slate-700' }) => <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
export const DiffBadge = ({ d }) => <Pill cls={DIFF[d]}>{d}</Pill>;
export const PhaseBadge = ({ phase }) => <Pill cls={PHASE[phase]?.[1]}>{PHASE[phase]?.[0] || phase}</Pill>;
export const VerdictBadge = ({ v }) => <Pill cls={VERDICT(v)}>{v}</Pill>;
export const Spinner = () => <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-green-500" />;
export const Loading = () => <div className="grid place-items-center py-20"><Spinner /></div>;
export const ErrorBox = ({ msg }) => (msg ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300">{msg}</div> : null);
export const OkBox = ({ msg }) => (msg ? <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-300">{msg}</div> : null);
export const Bar = ({ value, max = 100 }) => (
  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div className="h-full rounded-full bg-gradient-to-r from-yellow-400 via-lime-400 to-green-500" style={{ width: `${Math.min(100, (100 * value) / (max || 1))}%` }} /></div>
);
export const Stat = ({ label, value, pct }) => (
  <div className="card"><div className="text-sm text-slate-500 dark:text-slate-400">{label}</div><div className="mt-1 text-2xl font-bold dark:text-white">{value}</div>{pct !== undefined && <div className="mt-2"><Bar value={pct} /></div>}</div>
);
