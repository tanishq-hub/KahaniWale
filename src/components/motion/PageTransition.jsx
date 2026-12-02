import { useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation, useOutlet } from 'react-router-dom';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import { useSmoothScroll } from './SmoothScrollProvider';
import './PageTransition.css';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Smooth, calm opacity dissolve between routes.
 * Keeps transform untouched so sticky sections (like the Journey timeline) work cleanly,
 * and scrolls to top invisibly between exit and enter.
 */
export default function PageTransition() {
  const location = useLocation();
  const outlet = useOutlet();
  const { prefersReducedMotion } = useMotionPreferences();
  const { scrollToTop, refreshScrollTrigger } = useSmoothScroll();

  useEffect(() => {
    if (prefersReducedMotion) {
      scrollToTop();
      refreshScrollTrigger();
    }
  }, [location.pathname, prefersReducedMotion, scrollToTop, refreshScrollTrigger]);

  const handleExitComplete = useCallback(() => {
    scrollToTop();
    refreshScrollTrigger();
  }, [scrollToTop, refreshScrollTrigger]);

  if (prefersReducedMotion) {
    return (
      <div key={location.pathname} className="page-transition__content">
        {outlet}
      </div>
    );
  }

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={handleExitComplete}
    >
      <motion.div
        key={location.pathname}
        className="page-transition__content"
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { duration: 0.28, ease: EDITORIAL_EASE },
        }}
        exit={{
          opacity: 0,
          transition: { duration: 0.16, ease: EDITORIAL_EASE },
        }}
      >
        {outlet}
      </motion.div>
    </AnimatePresence>
  );
}
