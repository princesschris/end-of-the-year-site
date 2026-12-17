import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Home, KeyRound } from 'lucide-react';
import Falling from '../../components/Falling/Falling';
import GoldButton from '../../components/GoldButton/GoldButton';
import styles from './NotFound.module.css';

export default function NotFound() {
  const reduce = useReducedMotion();

  useEffect(() => {
    const previous = document.title;
    document.title = 'Page not found \u00b7 A Little Christmas';
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main className={styles.page}>
      <Falling count={18} />

      <div className={styles.center}>
        <motion.div
          className={styles.content}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <p className={styles.code} aria-hidden="true">404</p>
          <h1 className={styles.title}>This page wandered off into the snow</h1>
          <p className={styles.text}>
            The link may have a typo, or there is nothing wrapped up at this address.
            Let&rsquo;s get you back somewhere warm.
          </p>
          <div className={styles.actions}>
            <GoldButton to="/" icon={<Home size={18} />}>Back to the start</GoldButton>
            <GoldButton to="/access" variant="ghost" icon={<KeyRound size={18} />}>I have a code</GoldButton>
          </div>
        </motion.div>
      </div>
    </main>
  );
}