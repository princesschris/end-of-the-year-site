import { Gift } from 'lucide-react';
import styles from './GiftCard.module.css';

export default function GiftCard({ label = 'For someone dear' }) {
  return (
    <div className={styles.card} aria-hidden="true">
      <span className={styles.ribbonV} />
      <span className={styles.ribbonH} />
      <span className={styles.seal}>
        <Gift size={22} strokeWidth={1.6} />
      </span>
      <span className={styles.tag}>{label}</span>
    </div>
  );
}