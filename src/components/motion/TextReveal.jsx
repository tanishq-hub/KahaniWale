import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import './TextReveal.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Subtle editorial text settle.
 * Keeps motion quiet so the folio page-sheet reveal remains the single signature effect.
 */
export default function TextReveal({
  as: Component = 'div',
  children,
  className = '',
  delay = 0,
  duration = 0.44,
  y = 8,
  stagger = 0,
  triggerStart = 'top 94%',
  once = true,
  ...rest
}) {
  const containerRef = useRef(null);
  const { prefersReducedMotion, isTouchDevice } = useMotionPreferences();

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    if (prefersReducedMotion) {
      gsap.set(element, { opacity: 1, clearProps: 'transform' });
      if (stagger > 0 && element.children.length > 0) {
        gsap.set(element.children, { opacity: 1, clearProps: 'transform' });
      }
      return undefined;
    }

    const effectiveY = isTouchDevice ? Math.min(y, 6) : Math.min(y, 12);
    const effectiveDuration = isTouchDevice ? Math.min(duration, 0.35) : duration;
    const effectiveStagger = isTouchDevice ? 0 : stagger;
    const effectiveDelay = isTouchDevice ? Math.min(delay, 0.06) : delay;

    const ctx = gsap.context(() => {
      const targets =
        effectiveStagger > 0 && element.children.length > 0
          ? element.children
          : element;

      gsap.fromTo(
        targets,
        {
          opacity: 0,
          y: effectiveY,
        },
        {
          opacity: 1,
          y: 0,
          duration: effectiveDuration,
          delay: effectiveDelay,
          stagger: effectiveStagger,
          ease: 'power2.out',
          force3D: true,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: element,
            start: triggerStart,
            once,
            toggleActions: once
              ? 'play none none none'
              : 'play reverse play reverse',
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [
    prefersReducedMotion,
    isTouchDevice,
    delay,
    duration,
    y,
    stagger,
    triggerStart,
    once,
  ]);

  return (
    <Component
      ref={containerRef}
      className={`text-reveal ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
}
