import { useMemo } from 'react';
import styles from './AtmosphericBackground.module.css';

const rand = (min, max) => Math.random() * (max - min) + min;

export default function AtmosphericBackground({ variant = 'christmas' }) {
  // Fewer elements on small screens keeps scrolling and animation smooth.
  const scale =
    typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches ? 0.5 : 1;

  const field = useMemo(
    () => ({
      snow: Array.from({ length: Math.round(46 * scale) }, () => ({
        x: `${rand(0, 100)}%`,
        s: `${rand(2, 7).toFixed(1)}px`,
        d: `${rand(12, 28).toFixed(1)}s`,
        delay: `${(-rand(0, 28)).toFixed(1)}s`,
        drift: `${rand(-50, 50).toFixed(0)}px`,
        o: rand(0.25, 0.85).toFixed(2),
        b: Math.random() < 0.3 ? `${rand(1, 3).toFixed(1)}px` : '0px',
      })),
      particles: Array.from({ length: Math.round(20 * scale) }, () => ({
        x: `${rand(0, 100)}%`,
        y: `${rand(0, 100)}%`,
        s: `${rand(2, 4).toFixed(1)}px`,
        dx: `${rand(-60, 60).toFixed(0)}px`,
        dy: `${rand(-90, 40).toFixed(0)}px`,
        d: `${rand(16, 34).toFixed(1)}s`,
        delay: `${(-rand(0, 30)).toFixed(1)}s`,
      })),
      stars: Array.from({ length: Math.round(26 * scale) }, () => ({
        x: `${rand(0, 100)}%`,
        y: `${rand(0, 70)}%`,
        d: `${rand(4, 9).toFixed(1)}s`,
        delay: `${(-rand(0, 9)).toFixed(1)}s`,
      })),
      bokeh: Array.from({ length: Math.round(9 * scale) }, () => ({
        x: `${rand(0, 100)}%`,
        y: `${rand(0, 100)}%`,
        s: `${rand(36, 130).toFixed(0)}px`,
        dx: `${rand(-30, 30).toFixed(0)}px`,
        dy: `${rand(-40, 40).toFixed(0)}px`,
        d: `${rand(14, 30).toFixed(1)}s`,
        delay: `${(-rand(0, 20)).toFixed(1)}s`,
        o: rand(0.08, 0.2).toFixed(2),
      })),
    }),
    [scale],
  );

  return (
    <div
      className={`${styles.root} ${variant === 'newyear' ? styles.newyear : ''}`}
      aria-hidden="true"
    >
      <span className={`${styles.orb} ${styles.orbA}`} />
      <span className={`${styles.orb} ${styles.orbB}`} />
      <span className={`${styles.orb} ${styles.orbC}`} />

      {field.bokeh.map((b, i) => (
        <span
          key={`b${i}`}
          className={styles.bokeh}
          style={{ '--x': b.x, '--y': b.y, '--s': b.s, '--dx': b.dx, '--dy': b.dy, '--d': b.d, '--delay': b.delay, '--o': b.o }}
        />
      ))}
      {field.stars.map((s, i) => (
        <span
          key={`s${i}`}
          className={styles.star}
          style={{ '--x': s.x, '--y': s.y, '--d': s.d, '--delay': s.delay }}
        />
      ))}
      {field.particles.map((p, i) => (
        <span
          key={`p${i}`}
          className={styles.particle}
          style={{ '--x': p.x, '--y': p.y, '--s': p.s, '--dx': p.dx, '--dy': p.dy, '--d': p.d, '--delay': p.delay }}
        />
      ))}
      {field.snow.map((f, i) => (
        <span
          key={`f${i}`}
          className={styles.flake}
          style={{ '--x': f.x, '--s': f.s, '--d': f.d, '--delay': f.delay, '--drift': f.drift, '--o': f.o, '--b': f.b }}
        />
      ))}
    </div>
  );
}