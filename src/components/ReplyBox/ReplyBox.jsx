import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, Pencil, Send } from 'lucide-react';
import GoldButton from '../GoldButton/GoldButton';
import { ApiError, getReply, sendReply } from '../../lib/api';
import { loadSession } from '../../lib/session';
import styles from './ReplyBox.module.css';

const MAX = 600;
const REACTIONS = [
  { key: 'heart', emoji: '❤️', label: 'Love it' },
  { key: 'hug', emoji: '🤗', label: 'Hug' },
  { key: 'laugh', emoji: '😂', label: 'Haha' },
  { key: 'tears', emoji: '🥺', label: 'Moved' },
];

function errorText(err) {
  if (err instanceof ApiError) {
    if (err.status === 0) return 'Couldn\u2019t reach the server. Check your connection and try again.';
    if (err.code === 'too_long') return 'That\u2019s a bit long. Please keep it under 600 characters.';
    if (err.code === 'empty') return 'Pick a reaction or write a few words first.';
    if (err.code === 'not_opened' || err.code === 'locked') return 'Open your letter first, then you can reply.';
  }
  return 'Something went wrong sending your reply. Please try again.';
}

// type: 'christmas' | 'end_of_year'   tone: 'christmas' | 'newyear'
export default function ReplyBox({ type, tone = 'christmas' }) {
  const reduce = useReducedMotion();
  const boxRef = useRef(null);
  const [phase, setPhase] = useState('loading'); // loading | compose | sending | sent
  const [reaction, setReaction] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // If they already replied, show that reply.
  useEffect(() => {
    let cancelled = false;
    const s = loadSession();
    if (!s) {
      setPhase('compose');
      return undefined;
    }
    getReply(s.token, type)
      .then(({ reply }) => {
        if (cancelled) return;
        if (reply) {
          setReaction(reply.reaction ?? '');
          setMessage(reply.message ?? '');
          setPhase('sent');
        } else {
          setPhase('compose');
        }
      })
      .catch(() => {
        if (!cancelled) setPhase('compose');
      });
    return () => {
      cancelled = true;
    };
  }, [type]);

  async function submit(e) {
    e.preventDefault();
    if (phase === 'sending') return;
    if (!reaction && !message.trim()) {
      setError('Pick a reaction or write a few words first.');
      return;
    }
    const s = loadSession();
    if (!s) return;
    setPhase('sending');
    setError('');
    try {
      await sendReply(s.token, type, reaction, message.trim());
      setPhase('sent');
      // Bring the "thank you" into view (the form is taller than the confirmation).
      window.requestAnimationFrame(() => {
        boxRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      });
    } catch (err) {
      setPhase('compose');
      setError(errorText(err));
    }
  }

  if (phase === 'loading') return null;

  const chosen = REACTIONS.find((r) => r.key === reaction);
  const sending = phase === 'sending';

  return (
    <motion.section
      ref={boxRef}
      className={`${styles.box} ${tone === 'newyear' ? styles.newyear : styles.christmas}`}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: reduce ? 0 : 2, ease: 'easeOut' }}
      aria-label="Reply to this letter"
    >
      {phase === 'sent' ? (
        <div className={styles.sent} role="status">
          {chosen && <span className={styles.bigEmoji} aria-hidden="true">{chosen.emoji}</span>}
          <p className={styles.thanks}>Your reply has been sent. Thank you!</p>
          {message && <p className={styles.quote}>&ldquo;{message}&rdquo;</p>}
          <div className={styles.editBtn}>
            <GoldButton variant="ghost" onClick={() => setPhase('compose')} icon={<Pencil size={16} />}>
              Edit my reply
            </GoldButton>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className={styles.form} noValidate>
          <h2 className={styles.heading}>Want to say something back?</h2>
          <p className={styles.sub}>Pick a reaction, write a few words, or both.</p>

          <div className={styles.reactions} role="radiogroup" aria-label="Your reaction">
            {REACTIONS.map((r) => (
              <button
                key={r.key}
                type="button"
                role="radio"
                aria-checked={reaction === r.key}
                className={`${styles.reaction} ${reaction === r.key ? styles.picked : ''}`}
                onClick={() => setReaction(reaction === r.key ? '' : r.key)}
                disabled={sending}
              >
                <span className={styles.emoji} aria-hidden="true">{r.emoji}</span>
                <span className={styles.rlabel}>{r.label}</span>
              </button>
            ))}
          </div>

          <div className={styles.field}>
            <label htmlFor={`reply-${type}`} className={styles.label}>A few words (optional)</label>
            <textarea
              id={`reply-${type}`}
              className={styles.textarea}
              rows={4}
              maxLength={MAX}
              value={message}
              disabled={sending}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError('');
              }}
            />
            <span className={styles.count}>{message.length}/{MAX}</span>
          </div>

          <p className={styles.error} role="alert">{error}</p>

          <div className={styles.send}>
            <GoldButton
              type="submit"
              disabled={sending}
              busy={sending}
              icon={sending ? <Loader2 size={17} className={styles.spin} /> : <Send size={17} />}
            >
              {sending ? 'Sending…' : 'Send my reply'}
            </GoldButton>
          </div>
        </form>
      )}
    </motion.section>
  );
}