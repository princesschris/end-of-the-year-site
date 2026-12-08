import { Link } from 'react-router-dom';
import styles from './GoldButton.module.css';

export default function GoldButton({
  children,
  icon,
  variant = 'solid',
  to,
  onClick,
  disabled,
  type = 'button',
  busy,
}) {
  const cls = `${styles.btn} ${variant === 'ghost' ? styles.ghost : styles.solid}`;
  const inner = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled} aria-busy={busy}>
      {inner}
    </button>
  );
}