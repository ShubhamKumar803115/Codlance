import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LuChartBar,
  LuCodeXml,
  LuHistory,
  LuLayoutDashboard,
  LuLogOut,
  LuShieldCheck,
  LuTrophy,
  LuUser,
} from 'react-icons/lu';
import Logo from './Logo';
import { Spinner } from './ui';

const NAV = [
  ['/dashboard', 'Dashboard', LuLayoutDashboard],
  ['/problems', 'Problems', LuCodeXml],
  ['/contests', 'Contests', LuTrophy],
  ['/leaderboard', 'Leaderboard', LuChartBar],
  ['/submissions', 'Submissions', LuHistory],
  ['/profile', 'Profile', LuUser],
];

export default function AppShell({ title, children, adminOnly = false, wide = false }) {
  const { user, loading, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate('/login', { replace: true });
    else if (adminOnly && user.role === 'user') navigate('/dashboard', { replace: true });
  }, [loading, user, adminOnly, navigate]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center dark:bg-slate-900">
        <Spinner />
      </div>
    );
  }

  const links = user.role === 'user' ? NAV : [...NAV, ['/admin', 'Admin', LuShieldCheck]];

  return (
    <div className="min-h-screen dark:bg-slate-900 dark:text-slate-100">
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-navy p-4 transition-transform md:translate-x-0 ${
          open ? '' : '-translate-x-full'
        }`}
      >
        <Link
          to="/dashboard"
          className="flex items-center justify-center px-4 pb-4 mb-6 border-b border-white/10"
        >
          <Logo dark className="w-full max-w-[180px] h-auto object-contain" />
        </Link>
        <nav className="flex flex-1 flex-col gap-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-3 mb-2">
            MENU
          </div>
          {links.map(([href, label, Icon]) => {
            const active = path.startsWith(href);
            return (
              <Link
                key={href}
                to={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-full border px-3 py-2.5 text-sm font-medium ${
                  active
                    ? 'bg-gradient-to-r from-yellow-400/15 to-green-500/10 border-yellow-400/40 shadow-[0_0_12px_rgba(250,204,21,0.12)] text-white'
                    : 'border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon
                  size={18}
                  className={active ? 'shrink-0 text-yellow-400' : 'shrink-0'}
                />
                {label}
                {active && <span className="ml-auto h-2 w-2 rounded-full bg-green-400" />}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-yellow-400 to-green-500 font-extrabold text-slate-900 shadow-[0_0_14px_rgba(163,230,53,0.35)]">
            {user.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold text-white">{user.name}</div>
            <div className="mt-1 inline-block rounded-full border border-yellow-400/50 bg-yellow-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-yellow-300">
              {user.role}
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="rounded-lg p-2 text-rose-400 transition hover:bg-rose-500/15"
            aria-label="Sign out"
            title="Sign out"
          >
            <LuLogOut size={18} />
          </button>
        </div>
      </aside>
      <div className="md:ml-60">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-800 md:px-8">
          <button
            className="rounded-lg border border-slate-200 px-2.5 py-1 dark:border-slate-600 dark:text-white md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            ☰
          </button>
          <h1 className="hidden text-lg font-bold dark:text-white sm:block">{title}</h1>
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-black text-white text-base transition hover:bg-slate-900 shadow-sm"
            aria-label="Toggle dark/light mode"
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </header>
        <main className={`mx-auto ${wide ? 'max-w-7xl' : 'max-w-6xl'} p-4 md:p-8`}>{children}</main>
      </div>
    </div>
  );
}
