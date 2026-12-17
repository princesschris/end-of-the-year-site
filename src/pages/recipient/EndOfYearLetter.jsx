import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Bubbles from '../../components/Bubbles/Bubbles';
import Burst from '../../components/Burst/Burst';
import GoldButton from '../../components/GoldButton/GoldButton';
import ReplyBox from '../../components/ReplyBox/ReplyBox';
import SoundToggle from '../../components/SoundToggle/SoundToggle';
import { ApiError, openLetter } from '../../lib/api';
import { clearSession, loadSession } from '../../lib/session';
import { parseLetter } from '../../lib/letterContent';
import { playChime, primeSound } from '../../lib/sound';
import styles from './EndOfYearLetter.module.css';

const GOLD = ['#f7e6b8', '#d6b477', '#e7c46a', '#f5efe3', '#b8924f', '#c98a93'];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function errorText(err) {
  if (err instanceof ApiError) {
    if (err.code === 'locked') return 'This letter isn\u2019t ready to open yet. Your dashboard shows when it unlocks.';
    if (err.status === 0) return 'Couldn\u2019t reach the server. Check your connection and try again.';
  }
  return 'Something went wrong opening your letter. Please try again.';
}

// 2026 with a last digit that rolls over to 2027.
function Year({ rolled }) {
  return (
    <div className={styles.year} role="img" aria-label={rolled ? '2027' : '2026'}>
      <span className={styles.glyph} aria-hidden="true">202</span>
      <span className={styles.roll} aria-hidden="true">
        <span className={`${styles.rollInner} ${rolled ? styles.rolled : ''}`}>
          <span className={styles.glyph}>6</span>
          <span className={styles.glyph}>7</span>
        </span>
      </span>
    </div>
  );
}

function Streaks() {
  return (
    <div className={styles.streaks} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className={styles.streak} style={{ '--top': `${16 + i * 27}%`, '--delay': `${i * 0.28}s` }} />
      ))}
    </div>
  );
}

const list = { hidden: {}, show: { transition: { delayChildren: 0.8, staggerChildren: 0.45 } } };
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
};

export default function EndOfYearLetter() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const session = loadSession();
  const [stage, setStage] = useState('intro'); // intro | opening | letter
  const [rolled, setRolled] = useState(false);
  const [fx, setFx] = useState(false);
  const [letter, setLetter] = useState(null);
  const [error, setError] = useState('');

  async function openIt() {
    if (stage !== 'intro') return;
    const s = loadSession();
    if (!s) {
      navigate('/access', { replace: true });
      return;
    }

    primeSound();
    setError('');
    setStage('opening');
    const request = openLetter(s.token, 'end_of_year');
    request.catch(() => {}); // handled below

    await wait(reduce ? 0 : 700);

    let data;
    try {
      data = await request;
    } catch (err) {
      if (err instanceof ApiError && err.code === 'unauthorized') {
        clearSession();
        navigate('/access', { replace: true });
        return;
      }
      setError(errorText(err));
      setStage('intro');
      return;
    }

    const parsed = parseLetter(data.content);
    if (!parsed.message.trim()) {
      setError('This letter hasn\u2019t been written yet. Please check back soon.');
      setStage('intro');
      return;
    }

    setFx(true);
    setRolled(true);
    playChime('newyear');
    await wait(reduce ? 0 : 2400);
    setLetter(parsed);
    setStage('letter');
  }

  function replay() {
    setLetter(null);
    setRolled(false);
    setFx(false);
    setError('');
    setStage('intro');
  }

  const name = session?.name ?? '';
  const paragraphs = letter ? letter.message.split(/\n{2,}/) : [];

  return (
    <main className={styles.page}>
      <Bubbles />
      {fx && !reduce && stage === 'opening' && <Streaks />}

      <header className={styles.top}>
        <Link to="/dashboard" className={styles.back}>
          <ArrowLeft size={16} /> Back to my letters
        </Link>
        <SoundToggle kind="newyear" />
      </header>

      <div className={styles.center}>
        <AnimatePresence mode="wait">
          {stage !== 'letter' && (
            <motion.div
              key="intro"
              className={styles.intro}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.5 } }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <p className={styles.eyebrow}>New Year&rsquo;s Eve &middot; 2026</p>

              <div className={styles.holder}>
                <span className={styles.halo} />
                <Year rolled={rolled} />
                {fx && !reduce && <Burst colors={GOLD} count={64} />}
              </div>

              <h1 className={styles.title}>For {name}, at the close of the year</h1>

              <GoldButton onClick={openIt} disabled={stage !== 'intro'} icon={<Sparkles size={18} />}>
                {stage === 'intro' ? 'Open my letter' : 'Counting down…'}
              </GoldButton>
              <p className={styles.hint}>
                {stage === 'intro' ? 'Tap to step into 2027' : 'Almost midnight…'}
              </p>
              <p className={styles.error} role="alert">{error}</p>
            </motion.div>
          )}

          {stage === 'letter' && letter && (
            <motion.div key="letter" className={styles.paperWrap}>
              <motion.article
                className={styles.paper}
                initial={reduce ? false : { opacity: 0, y: 70, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 70, damping: 16 }}
              >
                <span className={styles.watermark} aria-hidden="true">2026</span>

                <motion.div className={styles.content} variants={list} initial={reduce ? false : 'hidden'} animate="show">
                  <motion.p variants={item} className={styles.dateline}>
                    New Year&rsquo;s Eve &middot; 2026
                  </motion.p>
                  {letter.greeting && (
                    <motion.h1 variants={item} className={styles.greeting}>{letter.greeting}</motion.h1>
                  )}
                  <motion.div variants={item} className={styles.divider} aria-hidden="true"><span /></motion.div>
                  {paragraphs.map((para, i) => (
                    <motion.p key={i} variants={item} className={styles.para}>{para}</motion.p>
                  ))}
                  {letter.signature && (
                    <motion.p variants={item} className={styles.sig}>{letter.signature}</motion.p>
                  )}
                </motion.div>

                <span className={styles.seal} aria-hidden="true">27</span>
              </motion.article>

              <motion.p
                className={styles.toast}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 1.4, duration: 1 }}
              >
                Here&rsquo;s to 2027
              </motion.p>

              <ReplyBox type="end_of_year" tone="newyear" />

              <motion.div
                className={styles.actions}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 1.6 }}
              >
                <GoldButton to="/dashboard" variant="ghost">Back to my letters</GoldButton>
                <GoldButton onClick={replay} variant="ghost">Replay the countdown</GoldButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}