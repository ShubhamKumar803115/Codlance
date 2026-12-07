import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { api, fmtDate } from '../services/api';
import AppShell from '../components/AppShell';
import { DiffBadge, ErrorBox, Loading, OkBox, PhaseBadge, Pill, Stat, VerdictBadge } from '../components/ui';
import { LuClock } from 'react-icons/lu';

const CATS = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Weekly Challenge', 'University Contest', 'Special Contest'];
const MIN = { Easy: 15, Medium: 25, Hard: 40, Expert: 60 };
const local = (d) => new Date(new Date(d).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?';
const threadFor = (item) => item.thread?.length
  ? item.thread
  : [
      { senderRole: 'user', text: item.message, createdAt: item.createdAt },
      ...(item.adminReply ? [{ senderRole: 'admin', text: item.adminReply, createdAt: item.repliedAt }] : []),
    ];
const EMPTY_C = () => ({
  name: '',
  category: 'Beginner',
  description: '',
  startTime: local(Date.now() + 3600e3),
  endTime: local(Date.now() + 4 * 3600e3),
  registrationDeadline: local(Date.now() + 3600e3),
  durationMin: 60,
  maxParticipants: 0,
  isPrivate: false,
  isPaid: false,
  entryFee: 0,
  prizePool: 0,
  inviteCode: '',
  problems: [],
});
const EMPTY_P = () => ({
  title: '',
  difficulty: 'Easy',
  topics: '',
  description: '',
  timeLimit: 2,
  memoryLimit: 256,
  tests: [
    { input: '', output: '', hidden: false },
    { input: '', output: '', hidden: true },
  ],
});

function Msg({ err, msg }) {
  return (
    <div className="space-y-2">
      <ErrorBox msg={err} />
      <OkBox msg={msg} />
    </div>
  );
}

function Overview() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api('/admin/overview')
      .then((response) => setData(response || {}))
      .catch((e) => {
        setErr(e.message);
        setData({});
      });
  }, []);
  if (!data) return <Loading />;
  const verdicts = Array.isArray(data.verdicts) ? data.verdicts : [];
  return (
    <div className="space-y-6">
      <ErrorBox msg={err} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total users" value={Number(data.users) || 0} />
        <Stat label="Contests" value={Number(data.contests) || 0} />
        <Stat label="Problems" value={Number(data.problems) || 0} />
        <Stat label="Submissions" value={Number(data.submissions) || 0} />
      </div>
      <div className="card">
        <h3 className="mb-3 font-bold dark:text-white">Submission verdicts</h3>
        <ul className="space-y-2">
          {verdicts.map((verdict, index) => (
            <li key={verdict?._id || verdict?.verdict || index} className="flex justify-between text-sm">
              <span className="font-medium dark:text-slate-200">
                {verdict?.verdict || 'Unknown'}
              </span>
              <span className="text-slate-500 dark:text-slate-400">{Number(verdict?.count) || 0}</span>
            </li>
          ))}
          {!verdicts.length && <li className="text-sm text-slate-500 dark:text-slate-400">No submissions yet.</li>}
        </ul>
      </div>
    </div>
  );
}

function Contests() {
  const [list, setList] = useState([]);
  const [probs, setProbs] = useState([]);
  const [f, setF] = useState(EMPTY_C);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [viewRegs, setViewRegs] = useState(null);

  const load = useCallback(() => {
    api('/contests').then((d) => setList(d.contests)).catch((e) => setErr(e.message));
    api('/problems').then((d) => setProbs(d.problems)).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const toggleP = (id) =>
    setF((prev) => {
      const has = prev.problems.includes(id);
      const next = has ? prev.problems.filter((x) => x !== id) : [...prev.problems, id];
      const auto = next.reduce((sum, pid) => sum + (MIN[probs.find((p) => p._id === pid)?.difficulty] || 30), 0);
      return { ...prev, problems: next, durationMin: auto || 60 };
    });

  const create = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await api('/contests', { method: 'POST', body: f });
      setMsg('Contest created as draft');
      setF(EMPTY_C());
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const act = async (id, path, ok) => {
    setErr('');
    setMsg('');
    try {
      await api(`/contests/${id}/${path}`, { method: 'POST' });
      setMsg(ok);
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this contest permanently?')) return;
    setErr('');
    try {
      await api(`/contests/${id}`, { method: 'DELETE' });
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const openRegs = async (id) => {
    try {
      const d = await api(`/contests/${id}/registrations`);
      setViewRegs(d);
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <div className="space-y-6">
      <Msg err={err} msg={msg} />
      <form onSubmit={create} className="card space-y-3">
        <h3 className="font-bold dark:text-white">Create a new contest</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Name</label>
            <input className="input" required value={f.name} onChange={set('name')} />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={f.category} onChange={set('category')}>
              {CATS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input" rows={2} value={f.description} onChange={set('description')} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label">Start time</label>
            <input className="input" type="datetime-local" required value={f.startTime} onChange={set('startTime')} />
          </div>
          <div>
            <label className="label">End time</label>
            <input className="input" type="datetime-local" required value={f.endTime} onChange={set('endTime')} />
          </div>
          <div>
            <label className="label">Registration deadline</label>
            <input className="input" type="datetime-local" value={f.registrationDeadline} onChange={set('registrationDeadline')} />
          </div>
        </div>
        <div className="grid items-end gap-3 sm:grid-cols-4">
          <div>
            <label className="label">Duration (min)</label>
            <input className="input" type="number" min={5} value={f.durationMin} onChange={set('durationMin')} />
          </div>
          <div>
            <label className="label">Max participants (0 = open)</label>
            <input className="input" type="number" min={0} value={f.maxParticipants} onChange={set('maxParticipants')} />
          </div>
          <div>
            <label className={`flex h-[42px] cursor-pointer select-none items-center gap-2.5 rounded-xl border px-3.5 text-sm font-medium transition ${
              f.isPrivate
                ? 'border-emerald-400 bg-emerald-50/80 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}>
              <input className="h-4 w-4 accent-emerald-600" type="checkbox" checked={f.isPrivate} onChange={set('isPrivate')} />
              Private contest
            </label>
          </div>
          <div>
            <label className={`flex h-[42px] cursor-pointer select-none items-center gap-2.5 rounded-xl border px-3.5 text-sm font-medium transition ${
              f.isPaid
                ? 'border-emerald-400 bg-emerald-50/80 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}>
              <input className="h-4 w-4 accent-emerald-600" type="checkbox" checked={f.isPaid} onChange={set('isPaid')} />
              Paid contest
            </label>
          </div>
        </div>
        {f.isPaid && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Entry fee (₹)</label>
              <input className="input" type="number" min={0} step="0.01" value={f.entryFee} onChange={set('entryFee')} />
            </div>
            <div>
              <label className="label">Prize pool (₹)</label>
              <input className="input" type="number" min={0} step="0.01" value={f.prizePool} onChange={set('prizePool')} />
            </div>
          </div>
        )}
        {f.isPrivate && (
          <div>
            <label className="label">Invitation code</label>
            <input className="input" value={f.inviteCode} onChange={set('inviteCode')} />
          </div>
        )}
        <div>
          <label className="label">Select problems ({f.problems.length} chosen)</label>
          <div className="grid max-h-48 grid-cols-2 gap-2 overflow-auto rounded-xl border border-slate-200 p-2 sm:grid-cols-3 dark:border-slate-700">
            {probs.map((p) => (
              <label
                key={p._id}
                className={`flex items-center gap-2 rounded-lg p-2 text-xs font-semibold ${
                  f.problems.includes(p._id) ? 'bg-green-100 dark:bg-green-900/40 text-green-900 dark:text-green-200' : 'hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <input type="checkbox" checked={f.problems.includes(p._id)} onChange={() => toggleP(p._id)} />
                <span className="truncate">{p.title}</span>
              </label>
            ))}
          </div>
        </div>
        <button className="btn-grad">Create contest</button>
      </form>

      <div className="space-y-3">
        {list.map((c) => (
          <div key={c._id} className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <PhaseBadge phase={c.phase} />
                <span className="font-bold dark:text-white">{c.name}</span>
                <Pill>{c.category}</Pill>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {fmtDate(c.startTime)} → {fmtDate(c.endTime)} · {c.durationMin}m · {c.problemCount} problems · {c.registrations} registered
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {c.phase === 'draft' && (
                <button className="btn-grad px-3 py-1 text-xs" onClick={() => act(c._id, 'publish', 'Published!')}>
                  Publish
                </button>
              )}
              {['registration', 'upcoming'].includes(c.phase) && (
                <button className="btn-ghost px-3 py-1 text-xs" onClick={() => act(c._id, 'go-live', 'Contest is now live!')}>
                  Go live now
                </button>
              )}
              {c.phase === 'ongoing' && (
                <button className="btn-danger px-3 py-1 text-xs" onClick={() => act(c._id, 'end', 'Contest ended')}>
                  End now
                </button>
              )}
              {['registration', 'upcoming'].includes(c.phase) && (
                <button className="btn-ghost px-3 py-1 text-xs" onClick={() => act(c._id, 'cancel', 'Cancelled')}>
                  Cancel
                </button>
              )}
              <button className="btn-ghost px-3 py-1 text-xs" onClick={() => openRegs(c._id)}>
                Participants ({c.registrations})
              </button>
              <button className="btn-danger px-3 py-1 text-xs" onClick={() => remove(c._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {viewRegs && (
        <div className="card">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="font-bold dark:text-white">Participants for {viewRegs.contest}</h4>
            <button className="btn-ghost text-xs" onClick={() => setViewRegs(null)}>
              Close
            </button>
          </div>
          <ul className="space-y-1 text-sm">
            {viewRegs.users.map((u) => (
              <li key={u._id} className="dark:text-slate-200">
                {u.name} <span className="text-slate-400">({u.email})</span>
              </li>
            ))}
            {!viewRegs.users.length && <li className="text-slate-500">No participants registered yet.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

function Problems() {
  const [list, setList] = useState([]);
  const [f, setF] = useState(EMPTY_P);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(() => api('/problems')
    .then((data) => setList(Array.isArray(data?.problems) ? data.problems.filter(Boolean) : []))
    .catch((e) => setErr(e.message)), []);
  useEffect(() => {
    load();
  }, [load]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setT = (i, k, v) => {
    const arr = [...f.tests];
    arr[i] = { ...arr[i], [k]: v };
    setF({ ...f, tests: arr });
  };

  const create = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const body = {
        ...f,
        topics: f.topics ? f.topics.split(',').map((s) => s.trim()).filter(Boolean) : [],
        sampleInput: f.tests[0]?.input || '',
        sampleOutput: f.tests[0]?.output || '',
      };
      await api('/problems', { method: 'POST', body });
      setMsg('Problem created');
      setF(EMPTY_P());
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <div className="space-y-6">
      <Msg err={err} msg={msg} />
      <form onSubmit={create} className="card space-y-3">
        <h3 className="font-bold dark:text-white">Create a problem</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Title</label>
            <input className="input" required value={f.title} onChange={set('title')} />
          </div>
          <div>
            <label className="label">Difficulty</label>
            <select className="input" value={f.difficulty} onChange={set('difficulty')}>
              {['Easy', 'Medium', 'Hard', 'Expert'].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Topics (comma-separated, e.g. Arrays, Dynamic)</label>
          <input className="input" value={f.topics} onChange={set('topics')} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Time limit (sec)</label>
            <input className="input" type="number" min={0.5} step={0.5} value={f.timeLimit} onChange={set('timeLimit')} />
          </div>
          <div>
            <label className="label">Memory (MB)</label>
            <input className="input" type="number" min={16} value={f.memoryLimit} onChange={set('memoryLimit')} />
          </div>
        </div>
        <div>
          <label className="label">Statement (include input and output format)</label>
          <textarea className="input" rows={4} required value={f.description} onChange={set('description')} />
        </div>
        <div>
          <label className="label">Test cases (the first is the visible sample; the others are hidden from users)</label>
          {f.tests.map((t, i) => (
            <div key={i} className="mb-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <textarea
                className="input font-mono text-xs"
                rows={2}
                placeholder="Input"
                value={t.input}
                onChange={(e) => setT(i, 'input', e.target.value)}
              />
              <textarea
                className="input font-mono text-xs"
                rows={2}
                placeholder="Expected output"
                value={t.output}
                onChange={(e) => setT(i, 'output', e.target.value)}
              />
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setF({ ...f, tests: f.tests.filter((_, j) => j !== i) })}
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setF({ ...f, tests: [...f.tests, { input: '', output: '', hidden: true }] })}
          >
            + Add test case
          </button>
        </div>
        <button className="btn-grad">Create problem</button>
      </form>
      <div className="card overflow-x-auto p-0">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Title</th>
              <th className="th">Difficulty</th>
              <th className="th">Points</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p._id}>
                <td className="td">
                  <Link to={`/problems/${p.slug}`} className="font-semibold hover:underline dark:text-green-400">
                    {p.title}
                  </Link>{' '}
                  {(Array.isArray(p.topics) ? p.topics : []).map((t) => (
                    <Pill key={t}>{t}</Pill>
                  ))}
                </td>
                <td className="td">
                  <DiffBadge d={p.difficulty} />
                </td>
                <td className="td">{p.points}</td>
                <td className="td">
                  <button
                    className="btn-danger px-2 py-1"
                    onClick={() =>
                      window.confirm(`Delete "${p.title}"?`) &&
                      api(`/problems/${p._id}`, { method: 'DELETE' }).then(load).catch((e) => setErr(e.message))
                    }
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Users() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const load = useCallback(() => api('/admin/users').then((d) => setList(d.users)).catch((e) => setErr(e.message)), []);
  useEffect(() => {
    load();
  }, [load]);
  const role = (id, r) =>
    api(`/admin/users/${id}/role`, { method: 'PUT', body: { role: r } })
      .then(load)
      .catch((e) => setErr(e.message));
  return (
    <div className="space-y-3">
      <ErrorBox msg={err} />
      <div className="card overflow-x-auto p-0">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Name</th>
              <th className="th">Email</th>
              <th className="th">Joined</th>
              <th className="th">Role</th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u._id}>
                <td className="td font-semibold dark:text-white">{u.name}</td>
                <td className="td">{u.email}</td>
                <td className="td text-slate-500 dark:text-slate-400">{fmtDate(u.createdAt)}</td>
                <td className="td">
                  <select className="input py-1" value={u.role} onChange={(e) => role(u._id, e.target.value)}>
                    <option>user</option>
                    <option>admin</option>
                    <option>superadmin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Submissions() {
  const [list, setList] = useState(null);
  useEffect(() => {
    api('/submissions')
      .then((d) => setList(d.submissions))
      .catch(() => setList([]));
  }, []);
  if (!list) return <Loading />;
  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full">
        <thead>
          <tr>
            <th className="th">User</th>
            <th className="th">Problem</th>
            <th className="th">Contest</th>
            <th className="th">Language</th>
            <th className="th">Verdict</th>
            <th className="th">When</th>
          </tr>
        </thead>
        <tbody>
          {list.map((s) => (
            <tr key={s._id}>
              <td className="td">{s.user?.name}</td>
              <td className="td">{s.problem?.title}</td>
              <td className="td">{s.contest?.name || 'Practice'}</td>
              <td className="td">{s.language}</td>
              <td className="td">
                <VerdictBadge v={s.verdict} />
              </td>
              <td className="td text-slate-500 dark:text-slate-400">{fmtDate(s.createdAt)}</td>
            </tr>
          ))}
          {!list.length && (
            <tr>
              <td className="td text-slate-500" colSpan={6}>
                No submissions yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Queries() {
  const [list, setList] = useState(null);
  const [topic, setTopic] = useState('All');
  const [status, setStatus] = useState('All');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});

  useEffect(() => {
    let active = true;
    api('/feedback')
      .then((data) => {
        if (active) setList(data.feedback);
      })
      .catch((e) => {
        if (active) {
          setErr(e.message);
          setList([]);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const updateStatus = async (feedbackId, nextStatus) => {
    setErr('');
    setSaving(feedbackId);
    try {
      const data = await api('/feedback', {
        method: 'PATCH',
        body: { feedbackId, status: nextStatus },
      });
      setList((items) => items.map((item) => item._id === feedbackId ? data.feedback : item));
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving('');
    }
  };

  const sendReply = async (feedbackId) => {
    const adminReply = (replyDrafts[feedbackId] || '').trim();
    if (!adminReply) {
      setErr('Write a reply before sending');
      return;
    }

    setErr('');
    setReplyDrafts((drafts) => ({ ...drafts, [feedbackId]: '' }));
    setSaving(`${feedbackId}:reply`);
    try {
      const data = await api('/feedback', {
        method: 'PATCH',
        body: { feedbackId, adminReply },
      });
      setList((items) => items.map((entry) => entry._id === feedbackId ? data.feedback : entry));
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving('');
    }
  };

  if (!list) return <Loading />;

  const visible = list.filter((item) =>
    (topic === 'All' || item.topic === topic) &&
    (status === 'All' || item.status === status)
  );
  const statusStyle = {
    open: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    reviewed: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
    resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  };
  const statusLabel = { open: 'Pending', reviewed: 'Reviewed', resolved: 'Resolved' };

  return (
    <div className="space-y-4">
      <ErrorBox msg={err} />
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <select
          aria-label="Filter queries by topic"
          className="input sm:min-w-[200px]"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          <option value="All">All Categories</option>
          {['Refund Query', 'Suggestion', 'Appreciation', 'Other'].map((value) => <option key={value}>{value}</option>)}
        </select>
        <select
          aria-label="Filter queries by status"
          className="input sm:min-w-[160px]"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="open">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>
        <span className="inline-flex w-fit items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 sm:ml-auto">
          {visible.length} {visible.length === 1 ? 'query' : 'queries'}
        </span>
      </div>

      {visible.length ? visible.map((item) => (
        <article key={item._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                {item.topic}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[item.status] || statusStyle.open}`}>
                {statusLabel[item.status] || 'Pending'}
              </span>
              {item.referenceId && (
                <>
                  <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-slate-200 dark:bg-slate-700 sm:block" />
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {item.referenceId}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <LuClock size={14} />
              <time dateTime={item.createdAt}>{fmtDate(item.createdAt)}</time>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                {initials(item.user?.name || '')}
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-slate-900 dark:text-white">{item.user?.name || 'Unknown user'}</div>
                <div className="truncate text-xs text-slate-500 dark:text-slate-400">{item.user?.email || 'Email unavailable'}</div>
              </div>
            </div>
            <label className={`inline-flex items-center gap-2 text-sm font-semibold ${item.status === 'resolved' ? 'text-slate-400' : 'cursor-pointer text-slate-700 dark:text-slate-200'}`}>
              <input
                type="checkbox"
                checked={item.status === 'reviewed'}
                disabled={item.status === 'resolved' || saving === item._id || saving === `${item._id}:reply`}
                onChange={(event) => updateStatus(item._id, event.target.checked ? 'reviewed' : 'open')}
                className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
              />
              Mark Reviewed
            </label>
          </div>

          <div className="p-4 sm:p-5">
            <div className="space-y-3">
              {threadFor(item).map((entry, index) => (
                <div
                  key={entry._id || `${item._id}-thread-${index}`}
                  className={`rounded-xl p-4 text-sm leading-6 ${
                    entry.senderRole === 'admin'
                      ? 'border border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100'
                      : 'bg-slate-50 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
                  }`}
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold">{entry.senderRole === 'admin' ? 'Codlance Support' : (item.user?.name || 'User')}</span>
                    {entry.createdAt && (
                      <time className="opacity-70" dateTime={entry.createdAt}>{fmtDate(entry.createdAt)}</time>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap break-words">{entry.text}</p>
                </div>
              ))}
            </div>
            {item.adminNote && (
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                <span className="font-semibold">Admin note: </span>{item.adminNote}
              </div>
            )}

            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              {item.status === 'resolved' ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">Resolved by user</p>
              ) : (
                <>
                  <label htmlFor={`reply-${item._id}`} className="mb-2 block text-sm font-bold text-slate-900 dark:text-white">
                    Reply to user
                  </label>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      sendReply(item._id);
                    }}
                    className="flex flex-col gap-3 sm:flex-row sm:items-stretch"
                  >
                    <textarea
                      id={`reply-${item._id}`}
                      aria-label={`Reply to ${item.user?.name || 'user'}`}
                      className="input min-h-[88px] w-full min-w-0 flex-1 resize-y"
                      rows={3}
                      maxLength={1000}
                      required
                      placeholder="Write a reply to the user..."
                      value={replyDrafts[item._id] || ''}
                      onChange={(event) => setReplyDrafts((drafts) => ({ ...drafts, [item._id]: event.target.value }))}
                    />
                    <button
                      type="submit"
                      disabled={saving === item._id || saving === `${item._id}:reply`}
                      className="whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {saving === `${item._id}:reply` ? 'Sending…' : 'Send Reply'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </article>
      )) : (
        <div className="card text-sm text-slate-500 dark:text-slate-400">No queries match these filters.</div>
      )}
    </div>
  );
}

const TABS = { Overview, Contests, Problems, Users, Submissions, Queries };

export default function AdminPage() {
  const [tab, setTab] = useState('Contests');
  const Tab = TABS[tab];
  return (
    <AppShell title="Admin" adminOnly>
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.keys(TABS).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
              tab === t
              ? 'border-transparent bg-gradient-to-r from-yellow-400 via-lime-400 to-green-500 text-slate-900 shadow hover:brightness-95'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <Tab />
    </AppShell>
  );
}
