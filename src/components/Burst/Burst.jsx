import { useMemo } from 'react';
import styles from './Burst.module.css';

const COLORS = ['#d6b477', '#e24a52', '#58b383', '#f5efe3', '#e7c46a', '#c4686c'];
const rand = (min, max) => Math.random() * (max - min) + min;

export default function Burst({ count = 46, colors = COLORS }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, () => {
        const angle = rand(-Math.PI * 0.95, -Math.PI * 0.05); // fans upward
        const dist = rand(120, 340);
        return {
          dx: `${(Math.cos(angle) * dist).toFixed(0)}px`,
          dy: `${(Math.sin(angle) * dist).toFixed(0)}px`,
          rot: `${rand(-540, 540).toFixed(0)}deg`,
          c: colors[Math.floor(Math.random() * colors.length)],
          w: `${rand(6, 12).toFixed(0)}px`,
          h: `${rand(8, 16).toFixed(0)}px`,
          delay: `${rand(0, 0.15).toFixed(2)}s`,
          round: Math.random() < 0.3,
        };
      }),
    [count, colors],
  );

  return (
    <div className={styles.root} aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`${styles.piece} ${p.round ? styles.round : ''}`}
          style={{ '--dx': p.dx, '--dy': p.dy, '--rot': p.rot, '--c': p.c, '--w': p.w, '--h': p.h, '--delay': p.delay }}
        />
      ))}
    </div>
  );
}