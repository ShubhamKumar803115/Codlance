'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/Logo';
import { ErrorBox } from '@/components/ui';

export default function LoginPage() {
  const { login, logout } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState('user');
  const [f, setF] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const u = await login(f.email, f.password);
      if (role === 'admin' && u.role === 'user') { logout(); throw new Error('This account is not an admin account'); }
      if (role === 'user' && u.role !== 'user') { logout(); throw new Error('This is an admin account. Choose Admin above.'); }
      router.push('/dashboard');
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_15%_15%,#FEF08A,transparent_35%),radial-gradient(circle_at_85%_85%,#BBF7D0,transparent_35%)] bg-slate-50 p-4">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4">
        <Link href="/"><Logo size={170} /></Link>
        <div className="grid grid-cols-2 gap-2">
          {[['user', '👤', 'User', 'Solve & compete'], ['admin', '🛠', 'Admin', 'Host contests']].map(([k, i, t, d]) => (
            <button type="button" key={k} onClick={() => setRole(k)} className={`rounded-xl border-2 p-3 text-center ${role === k ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-white'}`}>
              <div className="text-xl">{i}</div><div className="font-semibold">{t}</div><div className="text-xs text-slate-500">{d}</div>
            </button>
          ))}
        </div>
        <h2 className="text-lg font-bold">Sign in as {role === 'admin' ? 'Admin' : 'User'}</h2>
        <div><label className="label">Email</label><input className="input" type="email" required autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input className="input pr-16" type={show ? 'text' : 'password'} required minLength={6} autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2.5 text-sm font-semibold text-green-700">{show ? 'Hide' : 'Show'}</button>
          </div>
        </div>
        <ErrorBox msg={err} />
        <button className="btn-grad w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <div className="flex justify-between text-sm"><Link href="/forgot" className="font-semibold text-green-700">Forgot password?</Link>{role === 'user' && <Link href="/register" className="font-semibold text-green-700">Create account</Link>}</div>
      </form>
    </div>
  );
}
