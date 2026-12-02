import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';

gsap.registerPlugin(ScrollTrigger);

const SmoothScrollContext = createContext({
  lenis: null,
  scrollToTop: () => {},
  refreshScrollTrigger: () => {},
  stopScroll: () => {},
  startScroll: () => {},
});

/**
 * Connects Lenis smooth scrolling to GSAP ScrollTrigger on pointer/desktop devices.
 * Disables smooth-scroll hijacking on touch devices and when prefers-reduced-motion is set.
 */
export function SmoothScrollProvider({ children }) {
  const { prefersReducedMotion, isTouchDevice } = useMotionPreferences();
  const [lenisInstance, setLenisInstance] = useState(null);

  useEffect(() => {
    // Respect reduced motion and keep native touch inertia on touch devices
    if (prefersReducedMotion || isTouchDevice) {
      setLenisInstance(null);
      ScrollTrigger.refresh();
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 1.08,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    setLenisInstance(lenis);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, [prefersReducedMotion, isTouchDevice]);

  const scrollToTop = useCallback(() => {
    if (lenisInstance) {
      lenisInstance.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [lenisInstance]);

  const refreshScrollTrigger = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  const stopScroll = useCallback(() => {
    lenisInstance?.stop();
  }, [lenisInstance]);

  const startScroll = useCallback(() => {
    lenisInstance?.start();
  }, [lenisInstance]);

  const value = useMemo(
    () => ({
      lenis: lenisInstance,
      scrollToTop,
      refreshScrollTrigger,
      stopScroll,
      startScroll,
    }),
    [lenisInstance, scrollToTop, refreshScrollTrigger, stopScroll, startScroll]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
