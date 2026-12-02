import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api, fmtDate } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppShell from '../components/AppShell';
import { Bar, ErrorBox, Loading, OkBox, Stat, VerdictBadge } from '../components/ui';

export default function ProfilePage() {
  const { setUser } = useAuth();
  const [s, setS] = useState(null);
  const [f, setF] = useState({ name: '', currentPassword: '', newPassword: '' });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () =>
    api('/users/me/stats')
      .then((d) => {
        setS(d);
        setF((x) => ({ ...x, name: d.user.name }));
      })
      .catch((e) => setErr(e.message));

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const body = { name: f.name };
      if (f.newPassword) {
        body.currentPassword = f.currentPassword;
        body.newPassword = f.newPassword;
      }
      const d = await api('/users/me', { method: 'PUT', body });
      setUser(d.user);
      setMsg('Profile updated');
      setF({ ...f, currentPassword: '', newPassword: '' });
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <AppShell title="Profile">
      {!s && !err && <Loading />}
      {s && (
        <div className="space-y-6">
          <div className="card flex flex-wrap items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-yellow-300 to-green-500 text-2xl font-bold text-slate-900">
              {s.user.name[0].toUpperCase()}
            </div>
            <div>
              <div className="text-xl font-bold dark:text-white">{s.user.name}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">
                {s.user.email} · <span className="capitalize">{s.user.role}</span> · joined {fmtDate(s.joined)}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Solved" value={s.solvedCount} />
            <Stat label="Score" value={s.score} />
            <Stat label="Global rank" value={s.rank ? `#${s.rank}` : '—'} />
            <Stat label="Contests" value={s.attended} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card">
              <h3 className="mb-3 font-bold dark:text-white">Topic performance</h3>
              {Object.entries(s.topics)
                .sort((a, b) => b[1] - a[1])
                .map(([t, n]) => (
                  <div key={t} className="mb-2">
                    <div className="flex justify-between text-sm">
                      <span className="dark:text-slate-200">{t}</span>
                      <span className="text-slate-500 dark:text-slate-400">{n} solved</span>
                    </div>
                    <Bar value={n} max={Math.max(...Object.values(s.topics))} />
                  </div>
                ))}
              {!Object.keys(s.topics).length && <p className="text-sm text-slate-500 dark:text-slate-400">Solve problems to see your strengths.</p>}
            </div>
            <div className="card">
              <h3 className="mb-3 font-bold dark:text-white">Achievements</h3>
              <div className="grid grid-cols-2 gap-3">
                {s.achievements.map((a) => (
                  <div
                    key={a.key}
                    className={`rounded-xl border p-3 ${
                      a.earned
                        ? 'border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-900/30'
                        : 'border-slate-200 opacity-50 grayscale dark:border-slate-700'
                    }`}
                  >
                    <div className="text-sm font-semibold dark:text-slate-200">{a.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{a.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <form onSubmit={save} className="card max-w-xl space-y-3">
            <h3 className="font-bold dark:text-white">Edit profile</h3>
            <div>
              <label className="label">Username</label>
              <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Current password</label>
                <input
                  className="input"
                  type="password"
                  value={f.currentPassword}
                  onChange={(e) => setF({ ...f, currentPassword: e.target.value })}
                />
              </div>
              <div>
                <label className="label">New password</label>
                <input
                  className="input"
                  type="password"
                  value={f.newPassword}
                  onChange={(e) => setF({ ...f, newPassword: e.target.value })}
                />
              </div>
            </div>
            <ErrorBox msg={err} />
            <OkBox msg={msg} />
            <button className="btn-grad">Save changes</button>
          </form>
          <div className="card overflow-x-auto">
            <h3 className="mb-3 font-bold dark:text-white">Recent activity</h3>
            <table className="w-full">
              <tbody>
                {s.recent.map((r) => (
                  <tr key={r._id}>
                    <td className="td">
                      {r.slug ? (
                        <Link to={`/problems/${r.slug}`} className="font-semibold hover:underline dark:text-green-400">
                          {r.title}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="td dark:text-slate-300">{r.language}</td>
                    <td className="td">
                      <VerdictBadge v={r.verdict} />
                    </td>
                    <td className="td text-slate-500 dark:text-slate-400">{fmtDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
