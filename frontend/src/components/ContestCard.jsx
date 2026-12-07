import { Link } from 'react-router-dom';
import { PhaseBadge, Pill } from './ui';
import { fmtDate } from '../services/api';

export default function ContestCard({ c }) {
  const paid = c.isPaid && Number(c.entryFee) > 0;
  return (
    <div className="card flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <PhaseBadge phase={c.phase} />
          <Pill>{c.category}</Pill>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Pill cls={paid
            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
            : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'}
          >
            {paid ? `₹${Number(c.entryFee).toLocaleString('en-IN')} Entry` : 'Free'}
          </Pill>
          {paid && Number(c.prizePool) > 0 && (
            <Pill cls="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              Prize Pool: ₹{Number(c.prizePool).toLocaleString('en-IN')}
            </Pill>
          )}
        </div>
      </div>
      <h3 className="text-lg font-bold dark:text-white">{c.name}</h3>
      <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{c.description || 'No description.'}</p>
      <div className="text-xs text-slate-500 dark:text-slate-400">
        Starts {fmtDate(c.startTime)} · {c.durationMin} min · {c.problemCount} problems · {c.registrations} registered
      </div>
      <div className="mt-auto flex items-center gap-2 pt-2">
        <Link
          to={`/contests/${c._id}`}
          className={c.phase === 'ongoing' && c.registered ? 'btn-grad' : 'btn-dark'}
        >
          {c.phase === 'ongoing' && c.registered ? 'Enter contest' : 'View details'}
        </Link>
        {c.registered && <Pill cls="bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">Registered ✓</Pill>}
      </div>
    </div>
  );
}
