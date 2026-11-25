import Link from 'next/link';
import Logo from '@/components/Logo';

const FEATURES = [
  ['⏱', 'Timed contests', 'Server-controlled countdowns that survive refreshes and extra tabs.'],
  ['⚙', 'Real judging', 'C, C++, Python, Java and JavaScript on a sandboxed Judge0 judge.'],
  ['📈', 'Live rankings', 'Scores, solved counts and penalty time computed on the server.'],
  ['🌳', '58 problems', 'Easy to Expert: arrays, graphs, trees, DP, geometry and more.'],
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo size={150} />
        <div className="flex gap-2"><Link href="/login" className="btn-ghost">Sign in</Link><Link href="/register" className="btn-grad">Get started</Link></div>
      </header>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Write code. Win contests.<br /><span className="grad-text">Conquer the leaderboard.</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-500">Codlance is a competitive programming platform: practise problems, join timed contests, and climb the live rankings.</p>
        <div className="mt-8 flex justify-center gap-3"><Link href="/register" className="btn-grad px-6 py-3 text-base">Create free account</Link><Link href="/login" className="btn-dark px-6 py-3 text-base">Sign in</Link></div>
      </section>
      <section className="bg-navy py-14">
        <div className="mx-auto grid max-w-6xl gap-4 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([i, t, d]) => (
            <div key={t} className="rounded-2xl border border-white/10 bg-white/5 p-5 text-white"><div className="text-2xl">{i}</div><div className="mt-2 font-semibold">{t}</div><p className="mt-1 text-sm text-slate-400">{d}</p></div>
          ))}
        </div>
      </section>
    </div>
  );
}
