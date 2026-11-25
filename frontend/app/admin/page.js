'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, fmtDate } from '@/lib/api';
import AppShell from '@/components/AppShell';
import { DiffBadge, ErrorBox, Loading, OkBox, PhaseBadge, Pill, Stat, VerdictBadge } from '@/components/ui';

const CATS = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Weekly Challenge', 'University Contest', 'Special Contest'];
const MIN = { Easy: 15, Medium: 25, Hard: 40, Expert: 60 };
const local = (d) => new Date(new Date(d).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const EMPTY_C = () => ({ name: '', category: 'Beginner', description: '', startTime: local(Date.now() + 3600e3), endTime: local(Date.now() + 4 * 3600e3), registrationDeadline: local(Date.now() + 3600e3), durationMin: 60, maxParticipants: 0, isPrivate: false, inviteCode: '', problems: [] });
const EMPTY_P = () => ({ title: '', difficulty: 'Easy', topics: '', description: '', timeLimit: 2, memoryLimit: 256, tests: [{ input: '', output: '', hidden: false }, { input: '', output: '', hidden: true }] });

function Msg({ err, msg }) { return <div className="space-y-2"><ErrorBox msg={err} /><OkBox msg={msg} /></div>; }

function Overview() {
  const [o, setO] = useState(null);
  useEffect(() => { api('/admin/overview').then(setO).catch(() => {}); }, []);
  if (!o) return <Loading />;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="Users" value={o.users} /><Stat label="Problems" value={o.problems} /><Stat label="Contests" value={o.contests} /><Stat label="Submissions" value={o.submissions} /></div>
      <div className="card"><h3 className="mb-2 font-bold">Verdicts</h3><div className="flex flex-wrap gap-2">{o.verdicts.map((v) => <span key={v.verdict} className="flex items-center gap-2"><VerdictBadge v={v.verdict} /> {v.count}</span>)}{!o.verdicts.length && <span className="text-sm text-slate-500">No submissions yet.</span>}</div></div>
    </div>
  );
}

function Contests() {
  const [list, setList] = useState([]);
  const [problems, setProblems] = useState([]);
  const [f, setF] = useState(EMPTY_C());
  const [pq, setPq] = useState('');
  const [regs, setRegs] = useState({});
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(() => api('/contests').then((d) => setList(d.contests)).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); api('/problems').then((d) => setProblems(d.problems)).catch(() => {}); }, [load]);

  const toggle = (id) => {
    const ids = f.problems.includes(id) ? f.problems.filter((x) => x !== id) : [...f.problems, id];
    const mins = ids.reduce((a, pid) => a + (MIN[problems.find((p) => p._id === pid)?.difficulty] || 0), 0);
    setF({ ...f, problems: ids, durationMin: mins || f.durationMin });     // duration follows the questions picked
  };
  const run = async (fn, ok) => { setErr(''); setMsg(''); try { await fn(); setMsg(ok); await load(); } catch (e) { setErr(e.message); } };
  const create = (e) => {
    e.preventDefault();
    run(() => api('/contests', { method: 'POST', body: { ...f, startTime: new Date(f.startTime).toISOString(), endTime: new Date(f.endTime).toISOString(), registrationDeadline: new Date(f.registrationDeadline).toISOString() } }).then(() => setF(EMPTY_C())), 'Contest created as a draft. Publish it to open registration.');
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const showRegs = async (id) => setRegs({ ...regs, [id]: regs[id] ? null : (await api(`/contests/${id}/registrations`)).users });

  return (
    <div className="space-y-6">
      <Msg err={err} msg={msg} />
      <form onSubmit={create} className="card space-y-3">
        <h3 className="font-bold">Create contest</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">Name</label><input className="input" required value={f.name} onChange={set('name')} /></div>
          <div><label className="label">Category</label><select className="input" value={f.category} onChange={set('category')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label">Registration deadline</label><input className="input" type="datetime-local" required value={f.registrationDeadline} onChange={set('registrationDeadline')} /></div>
          <div><label className="label">Duration per participant (minutes, auto-filled from questions)</label><input className="input" type="number" min={5} max={600} required value={f.durationMin} onChange={set('durationMin')} /></div>
          <div><label className="label">Starts</label><input className="input" type="datetime-local" required value={f.startTime} onChange={set('startTime')} /></div>
          <div><label className="label">Ends</label><input className="input" type="datetime-local" required value={f.endTime} onChange={set('endTime')} /></div>
          <div><label className="label">Max participants (0 = unlimited)</label><input className="input" type="number" min={0} value={f.maxParticipants} onChange={set('maxParticipants')} /></div>
          <div className="flex items-end gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.isPrivate} onChange={set('isPrivate')} /> Private</label>{f.isPrivate && <input className="input" placeholder="Invitation code" value={f.inviteCode} onChange={set('inviteCode')} />}</div>
        </div>
        <div><label className="label">Description</label><textarea className="input" rows={2} value={f.description} onChange={set('description')} /></div>
        <div>
          <label className="label">Problems ({f.problems.length} selected)</label>
          <input className="input mb-2" placeholder="Filter problems…" value={pq} onChange={(e) => setPq(e.target.value)} />
          <div className="grid max-h-56 gap-1 overflow-auto rounded-xl border border-slate-200 p-2 sm:grid-cols-2">
            {problems.filter((p) => (p.title + (p.topics || []).join(' ')).toLowerCase().includes(pq.toLowerCase())).map((p) => (
              <label key={p._id} className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-slate-50"><input type="checkbox" checked={f.problems.includes(p._id)} onChange={() => toggle(p._id)} />{p.title} <DiffBadge d={p.difficulty} /></label>
            ))}
          </div>
        </div>
        <button className="btn-grad">Create contest</button>
      </form>

      <div className="card overflow-x-auto p-0">
        <table className="w-full"><thead><tr><th className="th">Contest</th><th className="th">Status</th><th className="th">Window</th><th className="th">Registered</th><th className="th">Controls</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c._id} className="align-top">
                <td className="td"><Link href={`/contests/${c._id}`} className="font-semibold hover:underline">{c.name}</Link><div className="text-xs text-slate-500">{c.problemCount} problems · {c.durationMin} min</div></td>
                <td className="td"><PhaseBadge phase={c.phase} /></td>
                <td className="td text-xs text-slate-500">{fmtDate(c.startTime)}<br />{fmtDate(c.endTime)}</td>
                <td className="td"><button className="font-semibold text-green-700 hover:underline" onClick={() => showRegs(c._id)}>{c.registrations}</button>
                  {regs[c._id] && <ul className="mt-1 text-xs text-slate-500">{regs[c._id].map((u) => <li key={u._id}>{u.name} {u.started && '▶'}</li>)}</ul>}</td>
                <td className="td"><div className="flex flex-wrap gap-1">
                  {c.status === 'draft' && <button className="btn-ghost px-2 py-1" onClick={() => run(() => api(`/contests/${c._id}/publish`, { method: 'POST' }), 'Published')}>Publish</button>}
                  {c.status === 'published' && c.phase !== 'ongoing' && c.phase !== 'completed' && <button className="btn-grad px-2 py-1" onClick={() => run(() => api(`/contests/${c._id}/go-live`, { method: 'POST' }), 'Contest is LIVE now')}>Go live now</button>}
                  {c.phase === 'ongoing' && <button className="btn-danger px-2 py-1" onClick={() => run(() => api(`/contests/${c._id}/end`, { method: 'POST' }), 'Contest ended')}>End now</button>}
                  {c.status === 'published' && c.phase !== 'completed' && <button className="btn-ghost px-2 py-1" onClick={() => run(() => api(`/contests/${c._id}/cancel`, { method: 'POST' }), 'Cancelled')}>Cancel</button>}
                  <button className="btn-danger px-2 py-1" onClick={() => window.confirm('Delete this contest?') && run(() => api(`/contests/${c._id}`, { method: 'DELETE' }), 'Deleted')}>Delete</button>
                </div></td>
              </tr>
            ))}
            {!list.length && <tr><td className="td text-slate-500" colSpan={5}>No contests yet.</td></tr>}
          </tbody></table>
      </div>
    </div>
  );
}

function Problems() {
  const [list, setList] = useState([]);
  const [f, setF] = useState(EMPTY_P());
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(() => api('/problems').then((d) => setList(d.problems)).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setT = (i, k, v) => setF({ ...f, tests: f.tests.map((t, j) => (j === i ? { ...t, [k]: v } : t)) });
  const create = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      const tests = f.tests.filter((t) => t.input.trim() && t.output.trim()).map((t, i) => ({ ...t, hidden: i === 0 ? false : t.hidden }));
      await api('/problems', { method: 'POST', body: { ...f, topics: f.topics.split(',').map((s) => s.trim()).filter(Boolean), timeLimit: Number(f.timeLimit), memoryLimit: Number(f.memoryLimit), sampleInput: tests[0]?.input, sampleOutput: tests[0]?.output, tests } });
      setMsg('Problem created'); setF(EMPTY_P()); load();
    } catch (e2) { setErr(e2.message); }
  };
  return (
    <div className="space-y-6">
      <form onSubmit={create} className="card space-y-3">
        <h3 className="font-bold">Add problem</h3>
        <Msg err={err} msg={msg} />
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2"><label className="label">Title</label><input className="input" required value={f.title} onChange={set('title')} /></div>
          <div><label className="label">Difficulty</label><select className="input" value={f.difficulty} onChange={set('difficulty')}>{Object.keys(MIN).map((d) => <option key={d}>{d}</option>)}</select></div>
          <div><label className="label">Topics (comma separated)</label><input className="input" value={f.topics} onChange={set('topics')} /></div>
          <div><label className="label">Time limit (s)</label><input className="input" type="number" min={1} value={f.timeLimit} onChange={set('timeLimit')} /></div>
          <div><label className="label">Memory (MB)</label><input className="input" type="number" min={16} value={f.memoryLimit} onChange={set('memoryLimit')} /></div>
        </div>
        <div><label className="label">Statement (include input and output format)</label><textarea className="input" rows={4} required value={f.description} onChange={set('description')} /></div>
        <div>
          <label className="label">Test cases (the first is the visible sample; the others are hidden from users)</label>
          {f.tests.map((t, i) => (
            <div key={i} className="mb-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <textarea className="input font-mono text-xs" rows={2} placeholder="Input" value={t.input} onChange={(e) => setT(i, 'input', e.target.value)} />
              <textarea className="input font-mono text-xs" rows={2} placeholder="Expected output" value={t.output} onChange={(e) => setT(i, 'output', e.target.value)} />
              <button type="button" className="btn-ghost" onClick={() => setF({ ...f, tests: f.tests.filter((_, j) => j !== i) })}>✕</button>
            </div>
          ))}
          <button type="button" className="btn-ghost" onClick={() => setF({ ...f, tests: [...f.tests, { input: '', output: '', hidden: true }] })}>+ Add test case</button>
        </div>
        <button className="btn-grad">Create problem</button>
      </form>
      <div className="card overflow-x-auto p-0">
        <table className="w-full"><thead><tr><th className="th">Title</th><th className="th">Difficulty</th><th className="th">Points</th><th className="th" /></tr></thead>
          <tbody>{list.map((p) => (<tr key={p._id}><td className="td"><Link href={`/problems/${p.slug}`} className="font-semibold hover:underline">{p.title}</Link> {p.topics.map((t) => <Pill key={t}>{t}</Pill>)}</td><td className="td"><DiffBadge d={p.difficulty} /></td><td className="td">{p.points}</td>
            <td className="td"><button className="btn-danger px-2 py-1" onClick={() => window.confirm(`Delete "${p.title}"?`) && api(`/problems/${p._id}`, { method: 'DELETE' }).then(load).catch((e) => setErr(e.message))}>Delete</button></td></tr>))}</tbody></table>
      </div>
    </div>
  );
}

function Users() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const load = useCallback(() => api('/admin/users').then((d) => setList(d.users)).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const role = (id, r) => api(`/admin/users/${id}/role`, { method: 'PUT', body: { role: r } }).then(load).catch((e) => setErr(e.message));
  return (
    <div className="space-y-3"><ErrorBox msg={err} />
      <div className="card overflow-x-auto p-0"><table className="w-full"><thead><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Joined</th><th className="th">Role</th></tr></thead>
        <tbody>{list.map((u) => (<tr key={u._id}><td className="td font-semibold">{u.name}</td><td className="td">{u.email}</td><td className="td text-slate-500">{fmtDate(u.createdAt)}</td><td className="td"><select className="input py-1" value={u.role} onChange={(e) => role(u._id, e.target.value)}><option>user</option><option>admin</option><option>superadmin</option></select></td></tr>))}</tbody></table></div>
    </div>
  );
}

function Submissions() {
  const [list, setList] = useState(null);
  useEffect(() => { api('/submissions').then((d) => setList(d.submissions)).catch(() => setList([])); }, []);
  if (!list) return <Loading />;
  return (
    <div className="card overflow-x-auto p-0"><table className="w-full"><thead><tr><th className="th">User</th><th className="th">Problem</th><th className="th">Contest</th><th className="th">Language</th><th className="th">Verdict</th><th className="th">When</th></tr></thead>
      <tbody>{list.map((s) => (<tr key={s._id}><td className="td">{s.user?.name}</td><td className="td">{s.problem?.title}</td><td className="td">{s.contest?.name || 'Practice'}</td><td className="td">{s.language}</td><td className="td"><VerdictBadge v={s.verdict} /></td><td className="td text-slate-500">{fmtDate(s.createdAt)}</td></tr>))}
        {!list.length && <tr><td className="td text-slate-500" colSpan={6}>No submissions yet.</td></tr>}</tbody></table></div>
  );
}

const TABS = { Overview, Contests, Problems, Users, Submissions };

export default function AdminPage() {
  const [tab, setTab] = useState('Contests');
  const Tab = TABS[tab];
  return (
    <AppShell title="Admin" adminOnly>
      <div className="mb-4 flex flex-wrap gap-2">{Object.keys(TABS).map((t) => (<button key={t} onClick={() => setTab(t)} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${tab === t ? 'border-navy bg-navy text-white' : 'border-slate-200 bg-white'}`}>{t}</button>))}</div>
      <Tab />
    </AppShell>
  );
}
