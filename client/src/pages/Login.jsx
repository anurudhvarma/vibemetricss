import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Field, Logo } from '../components/ui.jsx';

export default function Login() {
  const { user, login, register } = useAuth();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const mode = params.get('mode') === 'join' ? 'join' : 'login';
  const [form, setForm] = useState({ username: '', password: '', displayName: '', car: '', city: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const from = location.state?.from && location.state.from !== '/login' ? location.state.from : '/';

  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      if (mode === 'join') await register(form);
      else await login(form.username, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const switchMode = (m) => { setError(''); setParams(m === 'join' ? { mode: 'join' } : {}, { replace: true, state: location.state }); };

  return (
    <section className="container page auth-page">
      <div className="auth-card card">
        <div className="auth-brand"><Logo size={36} /></div>
        <h1>{mode === 'join' ? 'Join VibeMetrics' : 'Welcome back'}</h1>
        <p className="muted center">{mode === 'join' ? 'Where drivers connect, plan drives and share the journey. Join to post, comment and plan drives together.' : 'Log in to post, comment, vote and chat.'}</p>
        {import.meta.env.DEV && mode === 'login' && (
          <p className="dev-hint">Testing locally? Log in as a sample member — <b>meera</b>, <b>rohan</b>, <b>tanvi</b>, <b>harsh</b>, <b>iba</b> or <b>arjun</b> — with password <b>drive1234</b>.</p>
        )}

        <div className="segmented full">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Log in</button>
          <button type="button" className={mode === 'join' ? 'active' : ''} onClick={() => switchMode('join')}>Create account</button>
        </div>

        <form className="form" onSubmit={submit}>
          <Field label="Username" hint={mode === 'join' ? '3–20 characters: letters, numbers, underscores' : undefined}>
            <input value={form.username} onChange={set('username')} autoComplete="username" required minLength={3} maxLength={20} autoFocus />
          </Field>
          <Field label="Password" hint={mode === 'join' ? 'At least 8 characters' : undefined}>
            <input type="password" value={form.password} onChange={set('password')} autoComplete={mode === 'join' ? 'new-password' : 'current-password'} required minLength={mode === 'join' ? 8 : 1} />
          </Field>
          {mode === 'join' && (
            <>
              <Field label="Display name"><input value={form.displayName} onChange={set('displayName')} maxLength={40} placeholder="What should people call you?" /></Field>
              <div className="row">
                <Field label="Your car (optional)"><input value={form.car} onChange={set('car')} maxLength={60} placeholder="e.g. Tata Nexon EV" /></Field>
                <Field label="City (optional)"><input value={form.city} onChange={set('city')} maxLength={40} placeholder="e.g. Hyderabad" /></Field>
              </div>
            </>
          )}
          {error && <p className="field-error">{error}</p>}
          <button className="btn block lg" disabled={busy}>{busy ? 'Please wait…' : mode === 'join' ? 'Create account' : 'Log in'}</button>
        </form>
        <p className="muted small center">By joining you agree to keep it friendly. <Link to="/">Back to home</Link></p>
      </div>
    </section>
  );
}
