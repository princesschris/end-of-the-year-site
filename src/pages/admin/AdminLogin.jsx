import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import s from './admin.module.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError('That email and password don\u2019t match. Check them and try again.');
    setBusy(false);
  }

  return (
    <div className={`${s.scope} ${s.center}`}>
      <form className={`${s.card} ${s.loginCard}`} onSubmit={onSubmit}>
        <h1 className={s.pageTitle}>Sender studio</h1>
        <p className={s.pageSub}>Sign in to manage recipients and letters.</p>

        <div className={s.field}>
          <label className={s.label} htmlFor="email">Email</label>
          <input id="email" className={s.input} type="email" value={email} autoComplete="username"
            onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className={s.field}>
          <label className={s.label} htmlFor="password">Password</label>
          <input id="password" className={s.input} type="password" value={password} autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)} required />
        </div>

        <p className={s.formError} role="alert">{error}</p>

        <button className={`${s.btn} ${s.btnPrimary}`} type="submit" disabled={busy}>
          {busy ? <Loader2 size={16} className={s.spin} /> : null}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
