import { useEffect, useRef } from 'react';

// iPhones ask for permission before sharing motion data. Other phones don't.
export function needsMotionPermission() {
  return (
    typeof window !== 'undefined' &&
    typeof window.DeviceMotionEvent !== 'undefined' &&
    typeof window.DeviceMotionEvent.requestPermission === 'function'
  );
}

// Must be called from a tap.
export async function requestMotion() {
  try {
    return (await window.DeviceMotionEvent.requestPermission()) === 'granted';
  } catch {
    return false;
  }
}

// Calls onShake() when the phone is shaken. Make SHAKE_LEVEL higher if it triggers too easily.
const SHAKE_LEVEL = 30;

export function useShake(onShake, enabled = true) {
  const handler = useRef(onShake);
  handler.current = onShake;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return undefined;

    let last = null;
    let lastFire = 0;

    function onMotion(e) {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const cur = { x: a.x ?? 0, y: a.y ?? 0, z: a.z ?? 0 };
      if (last) {
        const delta = Math.abs(cur.x - last.x) + Math.abs(cur.y - last.y) + Math.abs(cur.z - last.z);
        const now = Date.now();
        if (delta > SHAKE_LEVEL && now - lastFire > 1500) {
          lastFire = now;
          handler.current();
        }
      }
      last = cur;
    }

    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [enabled]);
}