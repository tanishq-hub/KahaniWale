import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import './ImageReveal.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reusable scroll-triggered image reveal.
 * Animates only transform and opacity (soft curtain slide + subtle settle scale),
 * falls back to a simpler fade on touch devices, and skips motion under reduced-motion.
 */
export default function ImageReveal({
  children,
  className = '',
  delay = 0,
  duration = 0.68,
  variant = 'curtain',
  triggerStart = 'top 92%',
  once = true,
  ...rest
}) {
  const wrapperRef = useRef(null);
  const mediaRef = useRef(null);
  const curtainRef = useRef(null);
  const { prefersReducedMotion, isTouchDevice } = useMotionPreferences();

  const useCurtain = variant === 'curtain' && !isTouchDevice && !prefersReducedMotion;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const media = mediaRef.current;
    const curtain = curtainRef.current;
    if (!wrapper || !media) return undefined;

    if (prefersReducedMotion) {
      gsap.set(media, { opacity: 1, clearProps: 'transform' });
      if (curtain) {
        gsap.set(curtain, { opacity: 0, clearProps: 'transform' });
      }
      return undefined;
    }

    const ctx = gsap.context(() => {
      const scrollTriggerConfig = {
        trigger: wrapper,
        start: triggerStart,
        once,
        toggleActions: once
          ? 'play none none none'
          : 'play reverse play reverse',
      };

      if (useCurtain && curtain) {
        const tl = gsap.timeline({
          delay,
          scrollTrigger: scrollTriggerConfig,
        });

        tl.fromTo(
          curtain,
          { yPercent: 0, opacity: 1 },
          {
            yPercent: -102,
            opacity: 0.95,
            duration,
            ease: 'expo.out',
            force3D: true,
          },
          0
        ).fromTo(
          media,
          { opacity: 0.55, scale: 1.035 },
          {
            opacity: 1,
            scale: 1,
            duration: duration * 1.05,
            ease: 'expo.out',
            force3D: true,
            clearProps: 'transform',
          },
          0.04
        );
      } else {
        gsap.fromTo(
          media,
          {
            opacity: 0,
            scale: isTouchDevice ? 1.02 : 1.04,
          },
          {
            opacity: 1,
            scale: 1,
            duration: isTouchDevice ? 0.55 : Math.min(duration, 0.85),
            delay: isTouchDevice ? Math.min(delay, 0.08) : delay,
            ease: isTouchDevice ? 'power2.out' : 'power3.out',
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: scrollTriggerConfig,
          }
        );
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, [
    prefersReducedMotion,
    isTouchDevice,
    useCurtain,
    delay,
    duration,
    triggerStart,
    once,
  ]);

  return (
    <div ref={wrapperRef} className={`image-reveal ${className}`.trim()} {...rest}>
      <div ref={mediaRef} className="image-reveal__media">
        {children}
      </div>
      {useCurtain && (
        <div ref={curtainRef} className="image-reveal__curtain" aria-hidden="true" />
      )}
    </div>
  );
}
