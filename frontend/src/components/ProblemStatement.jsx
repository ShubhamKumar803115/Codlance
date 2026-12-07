import { DiffBadge, Pill } from './ui';

export default function ProblemStatement({ p }) {
  return (
    <div className="card">
      <h2 className="text-xl font-bold">{p.title}</h2>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <DiffBadge d={p.difficulty} />
        <Pill cls="bg-yellow-100 text-yellow-800">{p.points} pts</Pill>
        <span className="text-xs text-slate-500">{p.timeLimit}s · {p.memoryLimit} MB</span>
        {p.topics?.map((t) => <Pill key={t}>{t}</Pill>)}
      </div>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">{p.description}</p>

      {/* Hint section */}
      {p.explanation && (
        <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900/50 dark:bg-yellow-950/40">
          <div className="mb-1 flex items-center gap-2 text-sm font-bold text-yellow-800 dark:text-yellow-300">💡 Hint</div>
          <p className="text-sm text-yellow-700 dark:text-yellow-400">{p.explanation}</p>
        </div>
      )}

      {/* Sample input / expected output */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <div className="label flex items-center gap-1">📥 Sample input</div>
          <pre className="overflow-auto rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900 dark:text-slate-200">{p.sampleInput}</pre>
        </div>
        <div>
          <div className="label flex items-center gap-1">📤 Expected output</div>
          <pre className="overflow-auto rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900 dark:text-slate-200">{p.sampleOutput}</pre>
        </div>
      </div>
    </div>
  );
}
