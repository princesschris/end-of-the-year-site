import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, Loader2, LockKeyhole } from 'lucide-react';
import GoldButton from '../../components/GoldButton/GoldButton';
import { ApiError, verifyCode } from '../../lib/api';
import { saveSession } from '../../lib/session';
import SiteFooter from '../../components/SiteFooter/SiteFooter';
import styles from './AccessCode.module.css';

// status: 'idle' | 'checking' | 'success' | 'error'

function messageFor(err) {
  if (err instanceof ApiError) {
    if (err.code === 'invalid_code') return 'That code doesn\u2019t match. Check it and try again.';
    if (err.status === 401 || err.status === 403) {
      return `The server rejected the request (${err.code}). Check the Verify JWT setting on verify-code.`;
    }
    if (err.status === 429) return 'Too many attempts. Wait a few minutes, then try again.';
    if (err.status === 0) return 'Couldn\u2019t reach the server. Check your connection and try again.';
  }
  return 'Something went wrong on our side. Try again in a moment.';
}

export default function AccessCode() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [code, setCode] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [shake, setShake] = useState(0);
  const [name, setName] = useState('');

  const busy = status === 'checking' || status === 'success';

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    if (!code.trim()) {
      setStatus('error');
      setMessage('Enter your code to continue.');
      setShake((n) => n + 1);
      return;
    }
    setStatus('checking');
    setMessage('');
    try {
      const res = await verifyCode(code);
      saveSession({
        token: res.token,
        name: res.recipient.name,
        timezone: res.recipient.timezone,
        expiresAt: res.expires_at,
      });
      setName(res.recipient.name);
      setStatus('success');
      window.setTimeout(() => navigate('/dashboard'), reduce ? 300 : 1100);
    } catch (err) {
      setStatus('error');
      setMessage(messageFor(err));
      setShake((n) => n + 1);
    }
  }

  return (
    <main className={styles.page}>
      <Link to="/" className={styles.back}>
        <ArrowLeft size={16} /> Back
      </Link>

      <motion.section
        className={styles.panel}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <span className={styles.lock}>
          {status === 'success' ? <Check size={22} /> : <LockKeyhole size={22} />}
        </span>

        {status === 'success' ? (
          <div className={styles.welcome} role="status">
            <h1 className={styles.title}>Welcome, {name}.</h1>
            <p className={styles.lede}>Your letters are ready.</p>
          </div>
        ) : (
          <>
            <h1 className={styles.title}>This one&rsquo;s for you.</h1>
            <p className={styles.lede}>
              Enter the personal code from your invitation to open your letters.
            </p>

            <form onSubmit={onSubmit} className={styles.form} noValidate>
              <label htmlFor="code" className={styles.label}>
                Your personal code
              </label>
              <motion.div
                key={shake}
                animate={shake && !reduce ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
                transition={{ duration: 0.45 }}
              >
                <input
                  id="code"
                  className={styles.input}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  autoComplete="off"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={64}
                  disabled={busy}
                  aria-invalid={status === 'error'}
                  aria-describedby={message ? 'code-error' : undefined}
                />
              </motion.div>

              <p id="code-error" role="alert" className={styles.error}>
                {status === 'error' ? message : ''}
              </p>

              <GoldButton
                type="submit"
                disabled={busy}
                busy={status === 'checking'}
                icon={status === 'checking' ? <Loader2 size={18} className={styles.spin} /> : undefined}
              >
                {status === 'checking' ? 'Checking your code…' : 'Unlock my letters'}
              </GoldButton>
            </form>
          </>
        )}
      </motion.section>
          <SiteFooter floating note="Your code opens only your own letters. Replies are seen only by me." />
    </main>
  );
}