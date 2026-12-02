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

export default function LoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('user');
  const [f, setF] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const u = await login(f.email, f.password);
      if (role === 'admin' && u.role === 'user') {
        logout();
        throw new Error('This account is not an admin account');
      }
      if (role === 'user' && u.role !== 'user') {
        logout();
        throw new Error('This is an admin account. Choose Admin above.');
      }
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
          <div className="grid grid-cols-2 gap-2">
            {[
              ['user', '👤', 'User', 'Solve & compete'],
              ['admin', '🛠', 'Admin', 'Host contests'],
            ].map(([k, i, t, d]) => (
              <button
                type="button"
                key={k}
                onClick={() => setRole(k)}
                className={`rounded-xl border-2 p-3 text-center ${
                  role === k ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="text-xl">{i}</div>
                <div className="font-semibold text-slate-800">{t}</div>
                <div className="text-xs text-slate-500">{d}</div>
              </button>
            ))}
          </div>
          <h2 className="text-lg font-bold text-slate-800">Sign in as {role === 'admin' ? 'Admin' : 'User'}</h2>

          {/* Social sign-in buttons */}
          <div className="grid grid-cols-2 gap-2">
            {PROVIDERS.map(({ icon: Icon, label, bg, text }) => (
              <button
                key={label}
                type="button"
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${bg} ${text}`}
                onClick={() => {
                  setErr(`${label} OAuth integration is configured in backend. Please use email/password for direct access.`);
                }}
              >
                <Icon className="h-5 w-5" /> {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">or sign in with email</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              required
              autoComplete="username"
              value={f.email}
              onChange={(e) => setF({ ...f, email: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <input
                className="input pr-16"
                type={show ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="current-password"
                value={f.password}
                onChange={(e) => setF({ ...f, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-2.5 text-sm font-semibold text-green-700"
              >
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <ErrorBox msg={err} />
          <button className="btn-grad w-full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <div className="flex justify-between text-sm">
            <Link to="/forgot" className="font-semibold text-green-700">
              Forgot password?
            </Link>
            {role === 'user' && (
              <Link to="/register" className="font-semibold text-green-700">
                Create account
              </Link>
            )}
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
