import { SITE } from '../../lib/site';
import styles from './SiteFooter.module.css';

// note: optional extra line above the copyright; floating: pin to the bottom of a full-screen page
export default function SiteFooter({ note = '', floating = false }) {
  return (
    <footer className={`${styles.footer} ${floating ? styles.floating : ''}`}>
      {note && <p className={styles.note}>{note}</p>}
      <p>&copy; {SITE.year} {SITE.owner}. All rights reserved.</p>
    </footer>
  );
}