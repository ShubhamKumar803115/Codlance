'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import Logo from '@/components/Logo';
import { Spinner } from '@/components/ui';

const NAV = [['/dashboard', 'Dashboard', '▦'], ['/problems', 'Problems', '</>'], ['/contests', 'Contests', '🏆'], ['/leaderboard', 'Leaderboard', '📈'], ['/submissions', 'Submissions', '🕘'], ['/profile', 'Profile', '👤']];

export default function AppShell({ title, children, adminOnly = false }) {
  const { user, loading, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login');
    else if (adminOnly && user.role === 'user') router.replace('/dashboard');
  }, [loading, user, adminOnly, router]);

  if (loading || !user) return <div className="grid min-h-screen place-items-center dark:bg-slate-900"><Spinner /></div>;
  const links = user.role === 'user' ? NAV : [...NAV, ['/admin', 'Admin', '🛠']];
  const search = (e) => { e.preventDefault(); router.push(`/problems?q=${encodeURIComponent(q)}`); };

  return (
    <div className="min-h-screen dark:bg-slate-900 dark:text-slate-100">
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-navy p-4 transition-transform md:translate-x-0 ${open ? '' : '-translate-x-full'}`}>
        <Link href="/dashboard" className="mb-6 block px-1"><Logo dark size={160} /></Link>
        <nav className="flex flex-1 flex-col gap-1">
          {links.map(([href, label, icon]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${path.startsWith(href) ? 'bg-white/10 text-white shadow-[inset_3px_0_0_#FACC15]' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <span className="w-5 text-center">{icon}</span>{label}
            </Link>
          ))}
        </nav>
        <div className="rounded-xl bg-white/5 p-3 text-xs text-slate-300">
          <div className="font-semibold text-white">{user.name}</div>
          <div className="mb-2 capitalize">{user.role}</div>
          <button onClick={() => { logout(); router.push('/login'); }} className="text-yellow-300 hover:underline">Sign out</button>
        </div>
      </aside>
      <div className="md:ml-60">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-800 md:px-8">
          <button className="rounded-lg border border-slate-200 px-2.5 py-1 dark:border-slate-600 dark:text-white md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
          <h1 className="hidden text-lg font-bold dark:text-white sm:block">{title}</h1>
          <form onSubmit={search} className="ml-auto w-full max-w-sm">
            <input className="input py-2" placeholder="🔍 Search questions or topics (e.g. Trees)…" value={q} onChange={(e) => setQ(e.target.value)} />
          </form>
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="ml-2 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:hover:bg-slate-600"
            aria-label="Toggle dark/light mode"
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </header>
        <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
