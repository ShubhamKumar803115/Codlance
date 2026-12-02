import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import { LinkedInIcon, GitHubIcon, AppleIcon, GoogleIcon } from '../components/Icons';
import { ErrorBox } from '../components/ui';

const PROVIDERS = [
  { icon: GoogleIcon, label: 'Google', bg: 'bg-white hover:bg-slate-50 border-slate-200', text: 'text-slate-700' },
  { icon: GitHubIcon, label: 'GitHub', bg: 'bg-[#24292F] hover:bg-[#1b1f23] border-transparent', text: 'text-white' },
  { icon: LinkedInIcon, label: 'LinkedIn', bg: 'bg-[#0A66C2] hover:bg-[#004182] border-transparent', text: 'text-white' },
  { icon: AppleIcon, label: 'Apple', bg: 'bg-black hover:bg-slate-900 border-transparent', text: 'text-white' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await register(f.name, f.email, f.password);
      navigate('/dashboard');
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1 items-center justify-center bg-[radial-gradient(circle_at_15%_15%,#FEF08A,transparent_35%),radial-gradient(circle_at_85%_85%,#BBF7D0,transparent_35%)] bg-slate-50 p-4">
        <form onSubmit={submit} className="card w-full max-w-md space-y-4">
          <Link to="/">
            <Logo size={170} />
          </Link>
          <h2 className="text-lg font-bold text-slate-800">Create your account</h2>

          {/* Social sign-up buttons */}
          <div className="grid grid-cols-2 gap-2">
            {PROVIDERS.map(({ icon: Icon, label, bg, text }) => (
              <button
                key={label}
                type="button"
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${bg} ${text}`}
                onClick={() => setErr(`${label} sign-up coming soon!`)}
              >
                <Icon className="h-5 w-5" /> {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">or register with email</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div>
            <label className="label">Username</label>
            <input className="input" required minLength={3} maxLength={30} value={f.name} onChange={set('name')} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={f.email} onChange={set('email')} />
          </div>
          <div>
            <label className="label">Password (min 6 characters)</label>
            <input className="input" type="password" required minLength={6} value={f.password} onChange={set('password')} />
          </div>
          <ErrorBox msg={err} />
          <button className="btn-grad w-full" disabled={busy}>
            {busy ? 'Creating…' : 'Create account'}
          </button>
          <p className="text-center text-sm text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-green-700">
              Sign in
            </Link>
          </p>
        </form>
      </div>
      <Footer />
    </div>
  );
}
