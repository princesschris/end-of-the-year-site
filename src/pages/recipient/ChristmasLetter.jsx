import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Heart } from 'lucide-react';
import Falling from '../../components/Falling/Falling';
import Burst from '../../components/Burst/Burst';
import GoldButton from '../../components/GoldButton/GoldButton';
import ReplyBox from '../../components/ReplyBox/ReplyBox';
import SoundToggle from '../../components/SoundToggle/SoundToggle';
import { ApiError, openLetter } from '../../lib/api';
import { clearSession, loadSession } from '../../lib/session';
import { parseLetter } from '../../lib/letterContent';
import { playChime, primeSound } from '../../lib/sound';
import { needsMotionPermission, requestMotion, useShake } from '../../lib/useShake';
import styles from './ChristmasLetter.module.css';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function errorText(err) {
  if (err instanceof ApiError) {
    if (err.code === 'locked') return 'This letter isn\u2019t ready to open yet. Your dashboard shows when it unlocks.';
    if (err.status === 0) return 'Couldn\u2019t reach the server. Check your connection, then tap the gift to try again.';
  }
  return 'Something went wrong opening your letter. Tap the gift to try again.';
}

const PALETTES = [
  ['#e24a52', '#e7c46a', '#58b383'], // classic
  ['#bfe3ff', '#ffffff', '#8ec5ff'], // icy
  ['#ff8fb8', '#ffd1e3', '#8fe3c8'], // candy
  ['#ffa24a', '#ffd36b', '#ff6b5a'], // warm
];

// Tap the string of lights to change their colours.
function Lights() {
  const [p, setP] = useState(0);
  const [a, b, c] = PALETTES[p];
  const next = () => setP((n) => (n + 1) % PALETTES.length);

  return (
    <div
      className={styles.lights}
      style={{ '--a': a, '--b': b, '--c': c }}
      role="button"
      tabIndex={0}
      title="Tap the lights"
      aria-label="Change the colour of the lights"
      onClick={next}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          next();
        }
      }}
    >
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className={styles.light} style={{ '--i': i }} />
      ))}
    </div>
  );
}

const list = { hidden: {}, show: { transition: { delayChildren: 0.8, staggerChildren: 0.45 } } };
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
};

export default function ChristmasLetter() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const session = loadSession();
  const [stage, setStage] = useState('closed'); // closed | shaking | opening | letter
  const [letter, setLetter] = useState(null);
  const [error, setError] = useState('');
  const [taps, setTaps] = useState(0);
  const [secret, setSecret] = useState(false);
  const [needMotion, setNeedMotion] = useState(needsMotionPermission);

  const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  async function unwrap() {
    if (stage !== 'closed') return;
    const s = loadSession();
    if (!s) {
      navigate('/access', { replace: true });
      return;
    }

    primeSound();
    setError('');
    setStage('shaking');
    const request = openLetter(s.token, 'christmas');
    request.catch(() => {}); // handled below

    await wait(reduce ? 0 : 750);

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
      setStage('closed');
      return;
    }

    const parsed = parseLetter(data.content);
    if (!parsed.message.trim()) {
      setError('This letter hasn\u2019t been written yet. Please check back soon.');
      setStage('closed');
      return;
    }

    setStage('opening');
    playChime('christmas');
    await wait(reduce ? 0 : 1500);
    setLetter(parsed);
    setStage('letter');
  }

  // Shaking the phone opens the gift too.
  useShake(unwrap, stage === 'closed');

  async function enableShake() {
    if (await requestMotion()) setNeedMotion(false);
  }

  function wrapAgain() {
    setLetter(null);
    setError('');
    setTaps(0);
    setSecret(false);
    setStage('closed');
  }

  // The hidden message: tap the heart seal 5 times.
  function tapSeal() {
    const n = taps + 1;
    setTaps(n);
    if (n >= 5 && !secret) {
      setSecret(true);
      playChime('christmas');
    }
  }

  const name = session?.name ?? '';
  const first = name.trim().split(/\s+/)[0];
  const paragraphs = letter ? letter.message.split(/\n{2,}/) : [];

  let hint = 'Unwrapping…';
  if (stage === 'closed') hint = touch ? 'Tap the gift, or give your phone a shake' : 'Tap the gift to unwrap it';

  return (
    <main className={styles.page}>
      <Falling />

      <header className={styles.top}>
        <Link to="/dashboard" className={styles.back}>
          <ArrowLeft size={16} /> Back to my letters
        </Link>
        <SoundToggle kind="christmas" />
      </header>

      <div className={styles.center}>
        <AnimatePresence mode="wait">
          {stage !== 'letter' && (
            <motion.div
              key="gift"
              className={styles.unwrap}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.35 } }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            >
              <p className={styles.eyebrow}>Christmas morning &middot; 2026</p>
              <h1 className={styles.title}>A Christmas note for {name}</h1>

              <div className={styles.holder}>
                <button
                  type="button"
                  className={styles.box}
                  data-stage={stage}
                  onClick={unwrap}
                  aria-label="Unwrap your Christmas letter"
                >
                  <span className={styles.peek} />
                  <span className={styles.body} />
                  <span className={styles.lid}>
                    <span className={styles.bow} />
                    <span className={styles.knot} />
                  </span>
                  <span className={styles.tag}>For {first}</span>
                </button>
                {stage === 'opening' && !reduce && <Burst />}
              </div>

              <p className={styles.hint}>{hint}</p>

              {touch && needMotion && stage === 'closed' && (
                <button type="button" className={styles.shakeBtn} onClick={enableShake}>
                  Turn on shake to open
                </button>
              )}

              <p className={styles.error} role="alert">{error}</p>
            </motion.div>
          )}

          {stage === 'letter' && letter && (
            <motion.div key="letter" className={styles.paperWrap}>
              <motion.article
                className={styles.paper}
                initial={reduce ? false : { opacity: 0, y: 80, rotate: -3, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, rotate: reduce ? 0 : -0.5, scale: 1 }}
                transition={{ type: 'spring', stiffness: 70, damping: 15 }}
              >
                <span className={styles.stripe} />
                <span className={`${styles.tape} ${styles.tapeL}`} />
                <span className={`${styles.tape} ${styles.tapeR}`} />
                <Lights />

                <motion.div variants={list} initial={reduce ? false : 'hidden'} animate="show">
                  <motion.p variants={item} className={styles.dateline}>
                    Christmas morning &middot; 2026
                  </motion.p>
                  {letter.greeting && (
                    <motion.h1 variants={item} className={styles.greeting}>{letter.greeting}</motion.h1>
                  )}
                  <div className={styles.text}>
                    {paragraphs.map((para, i) => (
                      <motion.p key={i} variants={item} className={styles.para}>{para}</motion.p>
                    ))}
                  </div>
                  {letter.signature && (
                    <motion.p variants={item} className={styles.sig}>{letter.signature}</motion.p>
                  )}
                </motion.div>

                <motion.button
                  type="button"
                  className={styles.seal}
                  style={{ rotate: 8 }}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.85 }}
                  onClick={tapSeal}
                  aria-label="A little secret"
                >
                  <Heart size={22} fill="currentColor" />
                </motion.button>
              </motion.article>

              <AnimatePresence>
                {secret && (
                  <motion.div
                    key="secret"
                    className={styles.secret}
                    role="status"
                    initial={{ opacity: 0, y: 12, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 160, damping: 14 }}
                  >
                    <span className={styles.secretTitle}>
                      <Heart size={16} fill="currentColor" /> You found the secret!
                    </span>
                    <span className={styles.secretHand}>Merry Christmas, {first}.</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <ReplyBox type="christmas" tone="christmas" />

              <motion.div
                className={styles.actions}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 1.2 }}
              >
                <GoldButton to="/dashboard" variant="ghost">Back to my letters</GoldButton>
                <GoldButton onClick={wrapAgain} variant="ghost">Unwrap it again</GoldButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}