'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/Logo';
import { ErrorBox } from '@/components/ui';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await register(f.name, f.email, f.password); router.push('/dashboard'); }
    catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_15%_15%,#FEF08A,transparent_35%),radial-gradient(circle_at_85%_85%,#BBF7D0,transparent_35%)] bg-slate-50 p-4">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4">
        <Link href="/"><Logo size={170} /></Link>
        <h2 className="text-lg font-bold">Create your account</h2>
        <div><label className="label">Username</label><input className="input" required minLength={3} maxLength={30} value={f.name} onChange={set('name')} /></div>
        <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={set('email')} /></div>
        <div><label className="label">Password (min 6 characters)</label><input className="input" type="password" required minLength={6} value={f.password} onChange={set('password')} /></div>
        <ErrorBox msg={err} />
        <button className="btn-grad w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="text-center text-sm text-slate-500">Already registered? <Link href="/login" className="font-semibold text-green-700">Sign in</Link></p>
      </form>
    </div>
  );
}
