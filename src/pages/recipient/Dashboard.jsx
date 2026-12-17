import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Gift, Loader2, Lock, LockOpen } from 'lucide-react';
import Falling from '../../components/Falling/Falling';
import GoldButton from '../../components/GoldButton/GoldButton';
import { ApiError, getLetters } from '../../lib/api';
import { clearSession, loadSession } from '../../lib/session';
import { formatLongDate, splitDuration } from '../../lib/time';
import styles from './Dashboard.module.css';
import SiteFooter from '../../components/SiteFooter/SiteFooter';

const pad = (n) => String(n).padStart(2, '0');

const CARDS = {
  christmas: {
    theme: 'christmas',
    title: 'Christmas letter',
    eyebrow: 'Christmas morning \u00b7 2026',
    path: '/letters/christmas',
    teaser: 'A letter written for Christmas morning, waiting for you.',
  },
  end_of_year: {
    theme: 'newyear',
    title: 'End-of-year letter',
    eyebrow: 'New Year\u2019s Eve \u00b7 2026',
    path: '/letters/end-of-year',
    teaser: 'A look back at the year, and a welcome to 2027.',
  },
};

// Counts down to the release time using the server's clock, then asks the server again.
function Countdown({ target, offset, onDue }) {
  const [left, setLeft] = useState(() => Date.parse(target) - (Date.now() + offset));
  const lastTry = useRef(0);

  useEffect(() => {
    const tick = () => {
      const ms = Date.parse(target) - (Date.now() + offset);
      setLeft(ms);
      if (ms <= 0 && Date.now() - lastTry.current > 5000) {
        lastTry.current = Date.now();
        onDue();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target, offset, onDue]);

  if (left <= 0) {
    return (
      <p className={styles.unlocking}>
        <Loader2 size={16} className={styles.spin} /> Unlocking…
      </p>
    );
  }

  const { days, hours, minutes, seconds } = splitDuration(left);
  const units = [
    ['days', days],
    ['hours', hours],
    ['minutes', minutes],
    ['seconds', seconds],
  ];

  return (
    <div className={styles.countdown} role="timer">
      {units.map(([label, value]) => (
        <div key={label} className={styles.unit}>
          <span className={styles.num}>{label === 'days' ? value : pad(value)}</span>
          <span className={styles.unitLabel}>{label}</span>
        </div>
      ))}
    </div>
  );
}

function LetterCard({ kind, letter, timezone, offset, onDue, index, reduce }) {
  const cfg = CARDS[kind];
  const isChristmas = kind === 'christmas';

  let badge;
  if (!letter) badge = { cls: styles.badgeLocked, icon: <Lock size={13} />, text: 'Being prepared' };
  else if (letter.opened) badge = { cls: styles.badgeOpened, icon: <Check size={13} />, text: 'Opened' };
  else if (letter.released) badge = { cls: styles.badgeReady, icon: <LockOpen size={13} />, text: 'Available now' };
  else badge = { cls: styles.badgeLocked, icon: <Lock size={13} />, text: 'Locked' };

  return (
    <motion.article
      className={`${styles.card} ${styles[cfg.theme]}`}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15 * index, ease: 'easeOut' }}
    >
      <div className={styles.cardTop}>
        <span className={`${styles.badge} ${badge.cls}`}>
          {badge.icon}
          {badge.text}
        </span>
        <span className={styles.eyebrowSmall}>{cfg.eyebrow}</span>
      </div>

      {isChristmas ? (
        <span className={styles.seal}>
          <Gift size={26} strokeWidth={1.6} />
        </span>
      ) : (
        <p className={styles.year}>2026</p>
      )}

      <h2 className={styles.cardTitle}>{cfg.title}</h2>

      {letter && !letter.released && (
        <>
          <p className={styles.when}>
            Locked until <strong>{formatLongDate(letter.release_at, timezone)}</strong>{' '}
            <span className={styles.tz}>({timezone})</span>
          </p>
          <Countdown target={letter.release_at} offset={offset} onDue={onDue} />
        </>
      )}

      {letter && letter.released && (
        <>
          <p className={styles.when}>{cfg.teaser}</p>
          <div className={styles.action}>
            <GoldButton to={cfg.path} icon={<LockOpen size={17} />}>
              {letter.opened ? 'Read again' : 'Open letter'}
            </GoldButton>
          </div>
        </>
      )}

      {!letter && <p className={styles.when}>Your letter is still being written. Check back soon.</p>}
    </motion.article>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const session = loadSession();
  const [state, setState] = useState({ status: 'loading', data: null, offset: 0 });

  const load = useCallback(async () => {
    const s = loadSession();
    if (!s) {
      navigate('/access', { replace: true });
      return;
    }
    try {
      const data = await getLetters(s.token);
      setState({ status: 'ready', data, offset: Date.parse(data.server_now) - Date.now() });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'unauthorized') {
        clearSession();
        navigate('/access', { replace: true });
        return;
      }
      setState((prev) => (prev.data ? prev : { status: 'error', data: null, offset: 0 }));
    }
  }, [navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const name = state.data?.recipient.name ?? session?.name ?? '';
  const timezone = state.data?.recipient.timezone ?? session?.timezone ?? 'UTC';
  const byType = (t) => state.data?.letters.find((l) => l.type === t);

  function lock() {
    clearSession();
    navigate('/');
  }

  return (
    <main className={styles.page}>
      <Falling />

      <header className={styles.top}>
        <span className={styles.mark}>A Little Christmas</span>
        <GoldButton variant="ghost" onClick={lock}>
          Lock my letters
        </GoldButton>
      </header>

      <div className={styles.main}>
        <motion.div
          className={styles.intro}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <p className={styles.eyebrow}>A private space</p>
          <h1 className={styles.title}>Waiting for you, {name}.</h1>
          <p className={styles.lede}>
            These letters were written just for you. Each one opens at midnight, in your own time.
          </p>
        </motion.div>

        {state.status === 'loading' && (
          <p className={styles.state}>
            <Loader2 size={18} className={styles.spin} /> Gathering your letters…
          </p>
        )}

        {state.status === 'error' && (
          <div className={styles.state}>
            <p>We couldn&rsquo;t reach your letters just now.</p>
            <GoldButton variant="ghost" onClick={load}>
              Try again
            </GoldButton>
          </div>
        )}

        {state.status === 'ready' && (
          <div className={styles.grid}>
            <LetterCard kind="christmas" letter={byType('christmas')} timezone={timezone}
              offset={state.offset} onDue={load} index={0} reduce={reduce} />
            <LetterCard kind="end_of_year" letter={byType('end_of_year')} timezone={timezone}
              offset={state.offset} onDue={load} index={1} reduce={reduce} />
          </div>
        )}

        <p className={styles.foot}>Times are shown in {timezone}.</p>
      </div>
      <SiteFooter/>
    </main>
  );
}