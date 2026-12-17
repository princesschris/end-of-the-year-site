import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isSoundOn, playChime, primeSound, setSoundOn } from '../../lib/sound';
import styles from './SoundToggle.module.css';

// kind: 'christmas' | 'newyear' (decides which chime plays as a preview)
export default function SoundToggle({ kind = 'christmas' }) {
  const [on, setOn] = useState(isSoundOn);

  function toggle() {
    const next = !on;
    setSoundOn(next);
    setOn(next);
    if (next) {
      primeSound();
      playChime(kind); // a short preview so they know it works
    }
  }

  return (
    <button
      type="button"
      className={styles.btn}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Turn the chime off' : 'Turn the chime on'}
    >
      {on ? <Volume2 size={18} /> : <VolumeX size={18} />}
      <span>{on ? 'Chime on' : 'Chime off'}</span>
    </button>
  );
}