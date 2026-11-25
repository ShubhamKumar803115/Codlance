import { DiffBadge, Pill } from '@/components/ui';

export default function ProblemStatement({ p }) {
  return (
    <div className="card">
      <h2 className="text-xl font-bold">{p.title}</h2>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <DiffBadge d={p.difficulty} /><Pill cls="bg-yellow-100 text-yellow-800">{p.points} pts</Pill>
        <span className="text-xs text-slate-500">{p.timeLimit}s · {p.memoryLimit} MB</span>
        {p.topics?.map((t) => <Pill key={t}>{t}</Pill>)}
      </div>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{p.description}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div><div className="label">Sample input</div><pre className="overflow-auto rounded-xl bg-slate-50 p-3 text-xs">{p.sampleInput}</pre></div>
        <div><div className="label">Sample output</div><pre className="overflow-auto rounded-xl bg-slate-50 p-3 text-xs">{p.sampleOutput}</pre></div>
      </div>
      {p.explanation && <p className="mt-3 text-sm text-slate-600">{p.explanation}</p>}
    </div>
  );
}
