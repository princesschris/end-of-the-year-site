import { useMemo } from 'react';
import styles from './Bubbles.module.css';

const rand = (min, max) => Math.random() * (max - min) + min;

export default function Bubbles({ count = 34 }) {
  const small = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches;
  const total = small ? Math.round(count * 0.55) : count;

  const items = useMemo(
    () =>
      Array.from({ length: total }, () => ({
        star: Math.random() < 0.25,
        x: `${rand(0, 100)}%`,
        size: `${rand(5, 15).toFixed(0)}px`,
        d: `${rand(11, 24).toFixed(1)}s`,
        delay: `${(-rand(0, 24)).toFixed(1)}s`,
        sway: `${rand(18, 60).toFixed(0)}px`,
        o: rand(0.4, 0.95).toFixed(2),
      })),
    [total],
  );

  return (
    <div className={styles.root} aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className={styles.item}
          style={{ '--x': it.x, '--s': it.size, '--d': it.d, '--delay': it.delay, '--sway': it.sway, '--o': it.o }}
        >
          {it.star ? (
            <svg viewBox="0 0 24 24" fill="currentColor" className={styles.star}>
              <path d="M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z" />
            </svg>
          ) : (
            <i className={styles.bubble} />
          )}
        </span>
      ))}
    </div>
  );
}