import { useMemo } from 'react';
import styles from './Falling.module.css';

const COLORS = ['#d6b477', '#e49a9d', '#7fbf9a', '#f5efe3', '#c4686c'];
const rand = (min, max) => Math.random() * (max - min) + min;

const SHAPES = {
  star: <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" />,
  heart: <path d="M12 21s-7-4.6-9.3-9A5.2 5.2 0 0 1 12 6.5 5.2 5.2 0 0 1 21.3 12C19 16.4 12 21 12 21z" />,
  bauble: (
    <>
      <rect x="10" y="2" width="4" height="4" rx="1" />
      <circle cx="12" cy="14" r="8" />
    </>
  ),
  dot: <circle cx="12" cy="12" r="6" />,
};
const KEYS = Object.keys(SHAPES);

export default function Falling({ count = 26 }) {
  const small = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches;
  const total = small ? Math.round(count * 0.55) : count;

  const items = useMemo(
    () =>
      Array.from({ length: total }, () => ({
        shape: KEYS[Math.floor(Math.random() * KEYS.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        x: `${rand(0, 100)}%`,
        size: `${rand(14, 28).toFixed(0)}px`,
        d: `${rand(11, 22).toFixed(1)}s`,
        delay: `${(-rand(0, 22)).toFixed(1)}s`,
        sway: `${rand(20, 70).toFixed(0)}px`,
        spin: `${rand(-360, 360).toFixed(0)}deg`,
        o: rand(0.55, 0.95).toFixed(2),
      })),
    [total],
  );

  // Tapping a shape makes it pop, then it returns to its fall.
  function pop(e) {
    const el = e.currentTarget;
    if (el.dataset.popping) return;
    el.dataset.popping = '1';
    el.classList.add(styles.pop);
    window.setTimeout(() => {
      el.classList.remove(styles.pop);
      delete el.dataset.popping;
    }, 700);
  }

  return (
    <div className={styles.root} aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className={styles.item}
          onPointerDown={pop}
          style={{
            '--x': it.x, '--s': it.size, '--d': it.d, '--delay': it.delay,
            '--sway': it.sway, '--spin': it.spin, '--o': it.o, color: it.color,
          }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor">{SHAPES[it.shape]}</svg>
        </span>
      ))}
    </div>
  );
}