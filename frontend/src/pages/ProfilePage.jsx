import { Link, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api, fmtDate } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppShell from '../components/AppShell';
import { Bar, ErrorBox, Loading, OkBox, VerdictBadge } from '../components/ui';
import {
  LuCalendar,
  LuChevronDown,
  LuLifeBuoy,
  LuFlame,
  LuGem,
  LuGitBranch,
  LuGlobe,
  LuLayers,
  LuPencil,
  LuRocket,
  LuStar,
  LuSwords,
  LuTrophy,
  LuUserCheck,
} from 'react-icons/lu';

const ACHIEVEMENT_ICONS = {
  first: LuRocket,
  ten: LuTrophy,
  trees: LuGitBranch,
  hard: LuGem,
  contest: LuSwords,
  streak: LuFlame,
};

const SUPPORT_TOPICS = ['Refund Query', 'Suggestion', 'Appreciation', 'Other'];
const threadFor = (note) => note.thread?.length
  ? note.thread
  : [
      { senderRole: 'user', text: note.message, createdAt: note.createdAt },
      ...(note.adminReply ? [{ senderRole: 'admin', text: note.adminReply, createdAt: note.repliedAt }] : []),
    ];

export default function ProfilePage() {
  const { setUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [s, setS] = useState(null);
  const [f, setF] = useState({ name: '', currentPassword: '', newPassword: '' });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [support, setSupport] = useState({ topic: 'Suggestion', referenceId: '', message: '' });
  const [supportOpen, setSupportOpen] = useState(() =>
    ['topic', 'ref', 'referenceId', 'refundId'].some((key) => searchParams.has(key))
  );
  const [supportMessages, setSupportMessages] = useState([]);
  const [followUpDrafts, setFollowUpDrafts] = useState({});
  const [supportLoading, setSupportLoading] = useState(true);
  const [supportErr, setSupportErr] = useState('');
  const [supportMsg, setSupportMsg] = useState('');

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

  useEffect(() => {
    const topic = searchParams.get('topic');
    const referenceId = searchParams.get('referenceId') || searchParams.get('refundId') || searchParams.get('ref') || '';
    setSupport((current) => ({
      ...current,
      ...(SUPPORT_TOPICS.includes(topic) ? { topic } : {}),
      ...(referenceId ? { referenceId } : {}),
    }));
    if (['topic', 'ref', 'referenceId', 'refundId'].some((key) => searchParams.has(key))) {
      setSupportOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    api('/feedback')
      .then((data) => setSupportMessages(data.feedback))
      .catch((e) => setSupportErr(e.message))
      .finally(() => setSupportLoading(false));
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

  const submitSupport = async (e) => {
    e.preventDefault();
    setSupportErr('');
    setSupportMsg('');
    try {
      const data = await api('/feedback', { method: 'POST', body: support });
      setSupportMessages((messages) => [data.feedback, ...messages].slice(0, 50));
      setSupportMsg('Your message was submitted. You can review it below.');
      setSupport((current) => ({ ...current, message: '' }));
    } catch (e2) {
      setSupportErr(e2.message);
    }
  };

  const markResolved = async (feedbackId) => {
    setSupportErr('');
    setSupportMsg('');
    try {
      const data = await api('/feedback', {
        method: 'POST',
        body: { feedbackId, action: 'resolve' },
      });
      setSupportMessages((messages) =>
        messages.map((note) => note._id === feedbackId ? data.feedback : note)
      );
      setSupportMsg('Query marked as resolved.');
    } catch (e) {
      setSupportErr(e.message);
    }
  };

  const submitFollowUp = async (e, feedbackId) => {
    e.preventDefault();
    const followUpMessage = (followUpDrafts[feedbackId] || '').trim();
    setSupportErr('');
    setSupportMsg('');
    if (!followUpMessage) {
      setSupportErr('Follow-up message is required');
      return;
    }
    try {
      const data = await api('/feedback', {
        method: 'POST',
        body: { feedbackId, followUpMessage },
      });
      setSupportMessages((messages) =>
        messages.map((note) => note._id === feedbackId ? data.feedback : note)
      );
      setFollowUpDrafts((drafts) => ({ ...drafts, [feedbackId]: '' }));
      setSupportMsg('Follow-up sent.');
    } catch (e) {
      setSupportErr(e.message);
    }
  };

  return (
    <AppShell title="Profile" wide>
      {!s && !err && <Loading />}
      {s && (
        <div className="space-y-6">
          <section className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-gradient-to-r from-amber-50/60 via-white to-emerald-50/70 p-6 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/25">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-gradient-to-br from-yellow-400 to-green-500 text-3xl font-extrabold text-slate-900 shadow-sm">
              {s.user.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{s.user.name}</h2>
              <div className="mt-1 flex flex-wrap gap-x-2 text-sm text-slate-500 dark:text-slate-400">
                <span>{s.user.email}</span>
                <span aria-hidden="true">·</span>
                <span>Joined {fmtDate(s.joined)}</span>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="card flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300">
                <LuUserCheck size={21} />
              </span>
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{s.solvedCount}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Solved</div>
              </div>
            </div>
            <div className="card flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-300">
                <LuTrophy size={21} />
              </span>
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{s.score}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Score</div>
              </div>
            </div>
            <div className="card flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                <LuGlobe size={21} />
              </span>
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{s.rank ? `#${s.rank}` : '—'}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Global rank</div>
              </div>
            </div>
            <div className="card flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                <LuCalendar size={21} />
              </span>
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{s.attended}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Contests</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card">
              <h3 className="mb-5 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <LuLayers size={18} className="text-indigo-500" />
                Topic performance
              </h3>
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
              <h3 className="mb-5 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <LuStar size={18} className="text-amber-500" />
                Achievements
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {s.achievements.map((a) => {
                  const Icon = ACHIEVEMENT_ICONS[a.key] || LuStar;
                  return (
                    <div
                      key={a.key}
                      className={`flex items-start gap-3 rounded-xl border p-3 ${
                        a.earned
                          ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/30'
                          : 'border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/60'
                      }`}
                    >
                      <span className={`mt-0.5 shrink-0 ${a.earned ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                        <Icon size={19} />
                      </span>
                      <div className="min-w-0">
                        <div className={`text-sm font-semibold ${a.earned ? 'text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}>
                          {a.title}
                        </div>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card overflow-x-auto">
            <h3 className="mb-3 font-bold text-slate-900 dark:text-white">Recent activity</h3>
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

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setSupportOpen((open) => !open)}
              aria-expanded={supportOpen}
              aria-controls="profile-support-content"
              className="flex w-full items-center justify-between p-5 text-left"
            >
              <span>
                <span className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <LuLifeBuoy size={19} className="text-indigo-600 dark:text-indigo-400" />
                  Contact &amp; Support
                </span>
                <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">
                  Send us a note or ask about a refund or transaction.
                </span>
              </span>
              <LuChevronDown
                size={18}
                className={`shrink-0 text-slate-500 transition-transform duration-200 ${supportOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {supportOpen && (
              <div id="profile-support-content" className="border-t border-slate-100 dark:border-slate-800">
                <form onSubmit={submitSupport} className="space-y-4 p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="support-topic" className="label">Topic</label>
                      <select
                        id="support-topic"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        value={support.topic}
                        onChange={(e) => setSupport({ ...support, topic: e.target.value })}
                      >
                        {SUPPORT_TOPICS.map((topic) => <option key={topic}>{topic}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="support-reference" className="label">Reference ID <span className="font-normal text-slate-400">(optional)</span></label>
                      <input
                        id="support-reference"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        placeholder="RFD_... or TXN_..."
                        value={support.referenceId}
                        onChange={(e) => setSupport({ ...support, referenceId: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="support-message" className="label">Message</label>
                    <textarea
                      id="support-message"
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      rows={4}
                      maxLength={1000}
                      required
                      placeholder="How can we help?"
                      value={support.message}
                      onChange={(e) => setSupport({ ...support, message: e.target.value })}
                    />
                    <div className="mt-1 text-right text-xs text-slate-400">{support.message.length}/1000</div>
                  </div>
                  <ErrorBox msg={supportErr} />
                  <OkBox msg={supportMsg} />
                  <button className="btn-grad" type="submit">Submit message</button>
                </form>
                <div className="border-t border-slate-100 p-5 dark:border-slate-800">
                  <h4 className="mb-3 text-sm font-bold text-slate-800 dark:text-slate-100">Your recent messages</h4>
                  {supportLoading ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">Loading your messages…</p>
                  ) : supportMessages.length ? (
                    <div className="space-y-3">
                      {supportMessages.map((note) => (
                        <article key={note._id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/40">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">{note.topic}</span>
                              {note.referenceId && <span className="text-xs text-slate-500 dark:text-slate-400">Ref: {note.referenceId}</span>}
                              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                note.status === 'resolved'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                  : note.status === 'reviewed'
                                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300'
                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                              }`}>
                                {note.status === 'resolved' ? 'Resolved' : note.status === 'reviewed' ? 'Reviewed' : 'Open'}
                              </span>
                            </div>
                            <time className="text-xs text-slate-400" dateTime={note.createdAt}>{fmtDate(note.createdAt)}</time>
                          </div>
                          <div className="mt-3 space-y-3">
                            {threadFor(note).map((entry, index) => {
                              const isAdmin = entry.senderRole === 'admin';
                              return (
                                <div
                                  key={entry._id || `${note._id}-thread-${index}`}
                                  className={`rounded-xl border p-3 ${
                                    isAdmin
                                      ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-900 dark:bg-emerald-950/30'
                                      : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/60'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className={`text-xs font-bold ${isAdmin ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-200'}`}>
                                      {isAdmin ? 'Admin Response' : 'You'}
                                    </span>
                                    {entry.createdAt && (
                                      <time className="text-xs text-slate-400" dateTime={entry.createdAt}>
                                        {fmtDate(entry.createdAt)}
                                      </time>
                                    )}
                                  </div>
                                  <p className={`mt-1 whitespace-pre-wrap break-words text-sm ${isAdmin ? 'text-emerald-950 dark:text-emerald-100' : 'text-slate-700 dark:text-slate-300'}`}>
                                    {entry.text}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                          {['open', 'reviewed'].includes(note.status) && (
                            <button
                              type="button"
                              onClick={() => markResolved(note._id)}
                              className="mt-3 rounded-xl border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                            >
                              Mark Resolved
                            </button>
                          )}
                          {note.status !== 'resolved' && (
                            <form onSubmit={(e) => submitFollowUp(e, note._id)} className="mt-3 flex flex-col gap-2 sm:flex-row">
                              <input
                                className="w-full flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                aria-label="Follow-up message"
                                placeholder="Add a follow-up..."
                                maxLength={1000}
                                required
                                value={followUpDrafts[note._id] || ''}
                                onChange={(e) => setFollowUpDrafts((drafts) => ({ ...drafts, [note._id]: e.target.value }))}
                              />
                              <button type="submit" className="btn-ghost shrink-0">Send follow-up</button>
                            </form>
                          )}
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">No messages submitted yet.</p>
                  )}
                </div>
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setEditOpen((open) => !open)}
              aria-expanded={editOpen}
              className="flex w-full items-center justify-between p-5 text-left"
            >
              <span className="flex items-center gap-3 font-bold text-slate-900 dark:text-white">
                <LuPencil size={18} className="text-emerald-600 dark:text-emerald-400" />
                Edit profile
              </span>
              <LuChevronDown
                size={18}
                className={`text-slate-500 transition-transform duration-200 ${editOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {editOpen && (
              <form onSubmit={save} className="space-y-4 border-t border-slate-100 p-5 dark:border-slate-800">
                <div>
                  <label className="label">Username</label>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    value={f.name}
                    onChange={(e) => setF({ ...f, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label">Current password</label>
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      type="password"
                      value={f.currentPassword}
                      onChange={(e) => setF({ ...f, currentPassword: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label">New password</label>
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
