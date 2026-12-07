import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { api, fmtDate } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppShell from '../components/AppShell';
import CheckoutModal from '../components/CheckoutModal';
import Board from '../components/Board';
import ProblemStatement from '../components/ProblemStatement';
import Timer from '../components/Timer';
import Workspace from '../components/Workspace';
import { DiffBadge, ErrorBox, Loading, OkBox, PhaseBadge, Pill } from '../components/ui';

export default function ContestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [offset, setOffset] = useState(0);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [invite, setInvite] = useState('');
  const [problem, setProblem] = useState(null);
  const [solved, setSolved] = useState(new Set());
  const [rows, setRows] = useState([]);
  const [over, setOver] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await api(`/contests/${id}`);
      setOffset(d.now - Date.now());
      setData(d);
    } catch (e) {
      setErr(e.message);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const c = data?.contest;
  const part = data?.participation;

  useEffect(() => {
    if (!c || !['registration', 'upcoming'].includes(c.phase)) return undefined;
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [c?.phase, load]);

  useEffect(() => {
    if (!c || !['ongoing', 'completed'].includes(c.phase)) return undefined;
    const pull = () =>
      api(`/leaderboard/contest/${id}`)
        .then((d) => setRows(d.rows))
        .catch(() => {});
    pull();
    const t = setInterval(pull, 15000);
    return () => clearInterval(t);
  }, [c?.phase, id]);

  useEffect(() => {
    if (!part) return;
    api(`/submissions/mine?contest=${id}`)
      .then((d) =>
        setSolved(new Set(d.submissions.filter((s) => s.verdict === 'Accepted').map((s) => s.problem._id)))
      )
      .catch(() => {});
  }, [part, id]);

  const act = async (fn, ok) => {
    setErr('');
    setMsg('');
    try {
      const result = await fn();
      setMsg(typeof ok === 'function' ? ok(result) : ok);
      await load();
    } catch (e) {
      setErr(e.message);
    }
  };

  const open = (slug) =>
    api(`/problems/${slug}`)
      .then((d) => setProblem(d.problem))
      .catch((e) => setErr(e.message));

  if (!data) return <AppShell title="Contest">{err ? <ErrorBox msg={err} /> : <Loading />}</AppShell>;

  const running = c.phase === 'ongoing' && part && !over && +new Date(part.deadline) > Date.now() + offset;
  const locked = c.phase === 'ongoing' && !running;
  const isAdmin = user && user.role !== 'user';
  const requiresPayment = c.isPaid && Number(c.entryFee) > 0;
  const finished = over || locked || c.phase === 'completed';

  return (
    <AppShell title={c.name}>
      <Link to="/contests" className="mb-3 inline-block text-sm text-slate-500 hover:underline dark:text-slate-400">
        ← All contests
      </Link>
      <div className="card mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <PhaseBadge phase={c.phase} />
          <Pill>{c.category}</Pill>
          {c.isPrivate && <Pill>Private</Pill>}
          <Pill cls={requiresPayment
            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
            : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'}
          >
            {requiresPayment ? `₹${Number(c.entryFee).toLocaleString('en-IN')} Entry` : 'Free'}
          </Pill>
          {requiresPayment && Number(c.prizePool) > 0 && (
            <Pill cls="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              Prize Pool: ₹{Number(c.prizePool).toLocaleString('en-IN')}
            </Pill>
          )}
        </div>
        <h2 className="mt-2 text-2xl font-bold dark:text-white">{c.name}</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-300">{c.description}</p>
        <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Starts {fmtDate(c.startTime)} · ends {fmtDate(c.endTime)} · {c.durationMin} min per participant · {c.registrations}
          {c.maxParticipants ? `/${c.maxParticipants}` : ''} registered
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {!isAdmin && c.phase === 'registration' && !c.registered && (
            <>
              {c.isPrivate && (
                <input
                  className="input max-w-[200px]"
                  placeholder="Invitation code"
                  value={invite}
                  onChange={(e) => setInvite(e.target.value)}
                />
              )}
              {requiresPayment ? (
                <button className="btn-grad" onClick={() => setCheckoutOpen(true)}>
                  Pay ₹{Number(c.entryFee).toLocaleString('en-IN')} &amp; Register
                </button>
              ) : (
                <button
                  className="btn-grad"
                  onClick={() =>
                    act(
                      () => api(`/contests/${id}/register`, { method: 'POST', body: { inviteCode: invite } }),
                      'You are registered!'
                    )
                  }
                >
                  Register
                </button>
              )}
            </>
          )}
          {!isAdmin && c.registered && ['registration', 'upcoming'].includes(c.phase) && (
            <>
              <Pill cls="bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">Registered ✓</Pill>
              <button
                className="btn-ghost"
                onClick={() => {
                  if (
                    requiresPayment &&
                    !window.confirm(`Cancel registration and initiate a ₹${Number(c.entryFee).toLocaleString('en-IN')} demo refund?`)
                  ) {
                    return;
                  }
                  act(
                    () => api(`/contests/${id}/register`, { method: 'DELETE' }),
                    (result) => result.refunded
                      ? `Registration cancelled · ₹${Number(result.refundAmount).toLocaleString('en-IN')} demo refund initiated (ID: ${result.refundId})`
                      : 'Registration cancelled'
                  );
                }}
              >
                Cancel registration
              </button>
            </>
          )}
          {!isAdmin && c.phase === 'ongoing' && c.registered && !part && (
            <button className="btn-grad" onClick={() => act(() => api(`/contests/${id}/start`, { method: 'POST' }), 'Good luck!')}>
              Start contest
            </button>
          )}
          {!isAdmin && c.phase === 'ongoing' && !c.registered && (
            <Pill cls="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">Registration closed</Pill>
          )}
          {running && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-slate-500 dark:text-slate-400">Time left</span>
              <Timer deadline={part.deadline} offset={offset} onEnd={() => setOver(true)} />
            </div>
          )}
          {locked && <Pill cls="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">Your time is over</Pill>}

          {/* Exit button */}
          {finished && part && (
            <button className="btn-danger ml-auto flex items-center gap-2" onClick={() => navigate('/contests')}>
              🚪 Exit Contest
            </button>
          )}
        </div>
        <div className="mt-3 space-y-2">
          <ErrorBox msg={err} />
          <OkBox msg={msg} />
        </div>
      </div>

      {c.problems.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          <div className="card h-fit">
            <h3 className="mb-2 font-bold dark:text-white">Problems</h3>
            {c.problems.map((p) => (
              <button
                key={p._id}
                onClick={() => open(p.slug)}
                className={`mb-2 flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm ${
                  problem?._id === p._id
                    ? 'border-green-500 bg-green-50 dark:border-green-600 dark:bg-green-900/30'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                <span className="dark:text-slate-200">
                  {solved.has(p._id) ? '✅ ' : ''}
                  {p.title}
                </span>
                <DiffBadge d={p.difficulty} />
              </button>
            ))}
          </div>
          <div className="space-y-4">
            {!problem && <div className="card text-slate-500 dark:text-slate-400">Select a problem to start coding.</div>}
            {problem && (
              <>
                <ProblemStatement p={problem} />
                <Workspace
                  key={problem._id}
                  problem={problem}
                  contestId={c.phase === 'ongoing' ? id : undefined}
                  locked={locked}
                  onSubmitted={(d) => {
                    if (d.result.verdict === 'Accepted') setSolved(new Set([...solved, problem._id]));
                    api(`/leaderboard/contest/${id}`)
                      .then((x) => setRows(x.rows))
                      .catch(() => {});
                  }}
                />
              </>
            )}
          </div>
        </div>
      )}
      {c.problems.length === 0 && c.phase !== 'completed' && (
        <div className="card text-slate-500 dark:text-slate-400">Problems unlock for registered participants once the contest starts.</div>
      )}
      {['ongoing', 'completed'].includes(c.phase) && (
        <div className="mt-6">
          <h3 className="mb-3 font-bold dark:text-white">Live standings</h3>
          <Board rows={rows} contest />
        </div>
      )}
      {checkoutOpen && (
        <CheckoutModal
          contest={c}
          inviteCode={invite}
          onClose={() => setCheckoutOpen(false)}
          onSuccess={() => {
            setMsg('Payment complete. You are registered!');
            load();
          }}
        />
      )}
    </AppShell>
  );
}
