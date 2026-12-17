import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { KeyRound } from 'lucide-react';
import GiftCard from '../../components/GiftCard/GiftCard';
import GoldButton from '../../components/GoldButton/GoldButton';
import styles from './Landing.module.css';
import SiteFooter from '../../components/SiteFooter/SiteFooter';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } } };
const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
};

function countdownText() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const toChristmas = Math.round((new Date(2026, 11, 25) - today) / 86400000);
  if (toChristmas > 1) return `${toChristmas} days until Christmas`;
  if (toChristmas === 1) return 'Christmas is tomorrow';
  if (toChristmas === 0) return 'Merry Christmas!';
  const toNewYear = Math.round((new Date(2026, 11, 31) - today) / 86400000);
  if (toNewYear > 1) return `${toNewYear} days until the new year`;
  if (toNewYear === 1) return 'New Year\u2019s Eve is tomorrow';
  if (toNewYear === 0) return 'Happy New Year\u2019s Eve!';
  return '';
}

export default function Landing() {
  const reduce = useReducedMotion();
  const countdown = countdownText();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 16 });
  const sy = useSpring(py, { stiffness: 60, damping: 16 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-10, 10]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [8, -8]);

  function onMove(e) {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  }

  return (
    <main className={styles.page} onPointerMove={onMove}>
      <header className={styles.header}>
        <span className={styles.mark}>A Little Christmas</span>
      </header>

      <div className={styles.hero}>
        <motion.div className={styles.copy} variants={container} initial="hidden" animate="show">
          {countdown && (
            <motion.p variants={rise} className={styles.chip}>
              {countdown}
            </motion.p>
          )}

          <motion.h1 variants={rise} className={styles.title}>
            A little Christmas magic, just for you.
          </motion.h1>
          <motion.p variants={rise} className={styles.lede}>
            Some things are better when they&rsquo;re shared. And some words are worth saving for the
            right moment.
          </motion.p>
          <motion.div variants={rise} className={styles.actions}>
            <GoldButton to="/access" icon={<KeyRound size={18} />}>
              Open my letters
            </GoldButton>
            <p className={styles.hint}>Have your personal code ready.</p>
          </motion.div>
        </motion.div>

        <motion.div
          className={styles.stage}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.5, ease: 'easeOut' }}
        >
          <motion.div style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 900 }}>
            <GiftCard />
          </motion.div>
        </motion.div>
      </div>
          <SiteFooter />
    </main>
  );
}