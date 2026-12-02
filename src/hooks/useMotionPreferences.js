import { useEffect, useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const TOUCH_DEVICE_QUERY = '(hover: none), (pointer: coarse)';

function matchesQuery(query) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(query).matches;
}

/**
 * Tracks OS reduced-motion preference and coarse/touch input capability.
 * Used across Lenis, GSAP ScrollTrigger, and Framer Motion to disable or simplify motion.
 */
export function useMotionPreferences() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    matchesQuery(REDUCED_MOTION_QUERY)
  );
  const [isTouchDevice, setIsTouchDevice] = useState(() =>
    matchesQuery(TOUCH_DEVICE_QUERY)
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const reducedMotionMql = window.matchMedia(REDUCED_MOTION_QUERY);
    const touchDeviceMql = window.matchMedia(TOUCH_DEVICE_QUERY);

    const handleReducedMotionChange = (event) => {
      setPrefersReducedMotion(event.matches);
    };
    const handleTouchChange = (event) => {
      setIsTouchDevice(event.matches);
    };

    setPrefersReducedMotion(reducedMotionMql.matches);
    setIsTouchDevice(touchDeviceMql.matches);

    reducedMotionMql.addEventListener('change', handleReducedMotionChange);
    touchDeviceMql.addEventListener('change', handleTouchChange);

    return () => {
      reducedMotionMql.removeEventListener('change', handleReducedMotionChange);
      touchDeviceMql.removeEventListener('change', handleTouchChange);
    };
  }, []);

  return { prefersReducedMotion, isTouchDevice };
}
