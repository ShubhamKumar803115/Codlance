import { Link } from 'react-router-dom';
import { useState } from 'react';
import { api } from '../services/api';
import Logo from '../components/Logo';
import { ErrorBox, OkBox } from '../components/ui';

export default function ForgotPage() {
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ email: '', code: '', password: '' });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const send = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const d = await api('/auth/forgot', { method: 'POST', body: { email: f.email } });
      setMsg(d.devCode ? `Development mode: your code is ${d.devCode}` : 'If the account exists, a code was sent.');
      setStep(2);
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api('/auth/reset', { method: 'POST', body: f });
      setStep(3);
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <form onSubmit={step === 1 ? send : reset} className="card w-full max-w-md space-y-4">
        <Link to="/">
          <Logo size={170} />
        </Link>
        <h2 className="text-lg font-bold">Reset password</h2>
        {step === 1 && (
          <>
            <div>
              <label className="label">Account email (user or admin)</label>
              <input className="input" type="email" required value={f.email} onChange={set('email')} />
            </div>
            <ErrorBox msg={err} />
            <button className="btn-grad w-full">Send reset code</button>
          </>
        )}
        {step === 2 && (
          <>
            <OkBox msg={msg} />
            <div>
              <label className="label">6-digit code</label>
              <input className="input" required inputMode="numeric" value={f.code} onChange={set('code')} />
            </div>
            <div>
              <label className="label">New password</label>
              <input className="input" type="password" required minLength={6} value={f.password} onChange={set('password')} />
            </div>
            <ErrorBox msg={err} />
            <button className="btn-grad w-full">Set new password</button>
          </>
        )}
        {step === 3 && <OkBox msg="Password updated. You can sign in now." />}
        <Link to="/login" className="block text-center text-sm font-semibold text-green-700">
          ← Back to sign in
        </Link>
      </form>
    </div>
  );
}
