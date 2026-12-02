import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMotionPreferences } from '../../hooks';
import { getResponsiveImageSources } from '../../utils/sheetFields';
import { useSmoothScroll } from '../motion';
import './Lightbox.css';

function getTouchDistance(t1, t2) {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

/**
 * Full-screen 100dvh photo lightbox supporting:
 * - Next / Previous navigation (buttons + keyboard ArrowLeft / ArrowRight)
 * - Swipe left / right on touch devices
 * - Swipe down to close
 * - Two-finger pinch-to-zoom + double-tap zoom toggle
 * - Only animates transform and opacity
 */
export default function Lightbox({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const currentItem = isOpen ? items[activeIndex] : null;
  const currentSources = currentItem
    ? getResponsiveImageSources(currentItem.imageUrl)
    : { src: '', fallbackSrcSet: undefined };

  const { prefersReducedMotion, isTouchDevice } = useMotionPreferences();
  const { stopScroll, startScroll } = useSmoothScroll();

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const closeBtnRef = useRef(null);
  const gestureRef = useRef({
    mode: null, // 'swipe-x' | 'swipe-down' | 'pan' | 'pinch'
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    pinchStartDist: 0,
    pinchStartZoom: 1,
    lastTapTime: 0,
  });

  // Reset zoom/pan whenever active photo changes or lightbox closes
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  }, [activeIndex, isOpen]);

  const goNext = useCallback(() => {
    if (!items.length) return;
    onSelectIndex((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onSelectIndex]);

  const goPrev = useCallback(() => {
    if (!items.length) return;
    onSelectIndex((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onSelectIndex]);

  // Lock page scroll & bind keyboard navigation while open
  useEffect(() => {
    if (!isOpen) return undefined;

    document.body.style.overflow = 'hidden';
    stopScroll();
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      startScroll();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, goNext, goPrev, stopScroll, startScroll]);

  const toggleZoom = useCallback(() => {
    if (zoom > 1.05) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } else {
      setZoom(2);
    }
  }, [zoom]);

  const handleTouchStart = (event) => {
    const touches = event.touches;
    const g = gestureRef.current;

    if (touches.length === 2) {
      g.mode = 'pinch';
      g.pinchStartDist = getTouchDistance(touches[0], touches[1]);
      g.pinchStartZoom = zoom;
      setIsDragging(true);
      return;
    }

    if (touches.length === 1) {
      const now = Date.now();
      if (now - g.lastTapTime < 280) {
        g.lastTapTime = 0;
        toggleZoom();
        return;
      }
      g.lastTapTime = now;

      g.startX = touches[0].clientX;
      g.startY = touches[0].clientY;
      g.startPanX = pan.x;
      g.startPanY = pan.y;
      g.mode = zoom > 1.05 ? 'pan' : null;
      setIsDragging(true);
    }
  };

  const handleTouchMove = (event) => {
    const touches = event.touches;
    const g = gestureRef.current;

    if (g.mode === 'pinch' && touches.length === 2) {
      const dist = getTouchDistance(touches[0], touches[1]);
      if (g.pinchStartDist > 0) {
        const nextZoom = Math.min(
          3.5,
          Math.max(1, g.pinchStartZoom * (dist / g.pinchStartDist))
        );
        setZoom(nextZoom);
        if (nextZoom <= 1.02) {
          setPan({ x: 0, y: 0 });
        }
      }
      return;
    }

    if (touches.length !== 1) return;

    const dx = touches[0].clientX - g.startX;
    const dy = touches[0].clientY - g.startY;

    if (g.mode === 'pan') {
      const maxPan = (zoom - 1) * 180;
      setPan({
        x: Math.max(-maxPan, Math.min(maxPan, g.startPanX + dx)),
        y: Math.max(-maxPan, Math.min(maxPan, g.startPanY + dy)),
      });
      return;
    }

    if (!g.mode) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        g.mode = 'swipe-x';
      } else if (dy > 10 && Math.abs(dy) > Math.abs(dx)) {
        g.mode = 'swipe-down';
      }
    }

    if (g.mode === 'swipe-x') {
      setDragOffset({ x: dx, y: 0 });
    } else if (g.mode === 'swipe-down') {
      setDragOffset({ x: 0, y: Math.max(0, dy) });
    }
  };

  const handleTouchEnd = () => {
    const g = gestureRef.current;
    setIsDragging(false);

    if (g.mode === 'pinch') {
      if (zoom <= 1.06) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
      g.mode = null;
      return;
    }

    if (g.mode === 'swipe-x') {
      if (dragOffset.x < -55) {
        goNext();
      } else if (dragOffset.x > 55) {
        goPrev();
      }
      setDragOffset({ x: 0, y: 0 });
    } else if (g.mode === 'swipe-down') {
      if (dragOffset.y > 90) {
        onClose();
      } else {
        setDragOffset({ x: 0, y: 0 });
      }
    }

    g.mode = null;
  };

  const backdropFade =
    dragOffset.y > 0 ? Math.max(0.25, 1 - dragOffset.y / 320) : 1;

  const overlayTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: isTouchDevice ? 0.2 : 0.28, ease: [0.22, 1, 0.36, 1] };

  return (
    <AnimatePresence>
      {isOpen && currentItem && (
        <motion.div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title || 'Portfolio photograph'}
          initial={{ opacity: 0 }}
          animate={{ opacity: backdropFade }}
          exit={{ opacity: 0 }}
          transition={overlayTransition}
        >
          <div
            className="lightbox__backdrop"
            onClick={onClose}
            aria-hidden="true"
          />

          <div className="lightbox__topbar">
            <span className="lightbox__counter">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(items.length).padStart(2, '0')}
            </span>

            <div className="lightbox__top-actions">
              <button
                type="button"
                className="lightbox__icon-btn"
                onClick={toggleZoom}
                aria-label={zoom > 1.05 ? 'Reset zoom' : 'Zoom in'}
              >
                {zoom > 1.05 ? '1×' : '2×'}
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                className="lightbox__icon-btn lightbox__close-btn"
                onClick={onClose}
                aria-label="Close lightbox"
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </div>
          </div>

          <div
            className="lightbox__stage"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          >
            {items.length > 1 && (
              <button
                type="button"
                className="lightbox__nav lightbox__nav--prev"
                onClick={goPrev}
                aria-label="Previous photograph"
              >
                <span aria-hidden="true">&#8592;</span>
              </button>
            )}

            <div
              className={`lightbox__media-wrap ${
                isDragging ? 'lightbox__media-wrap--dragging' : ''
              }`}
              style={{
                transform: `translate3d(${dragOffset.x + pan.x}px, ${
                  dragOffset.y + pan.y
                }px, 0) scale(${zoom})`,
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={currentItem.id}
                  src={currentSources.src || currentItem.imageUrl}
                  srcSet={currentSources.fallbackSrcSet}
                  sizes={currentSources.fallbackSrcSet ? '92vw' : undefined}
                  alt={currentItem.alt}
                  className="lightbox__img"
                  decoding="async"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, scale: 0.985 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, scale: 0.985 }
                  }
                  transition={overlayTransition}
                  draggable={false}
                />
              </AnimatePresence>
            </div>

            {items.length > 1 && (
              <button
                type="button"
                className="lightbox__nav lightbox__nav--next"
                onClick={goNext}
                aria-label="Next photograph"
              >
                <span aria-hidden="true">&#8594;</span>
              </button>
            )}
          </div>

          <div className="lightbox__caption-bar">
            <div className="lightbox__caption-meta">
              {currentItem.category && (
                <span className="lightbox__category">{currentItem.category}</span>
              )}
              {currentItem.title && (
                <p className="lightbox__title">{currentItem.title}</p>
              )}
            </div>
            <p className="lightbox__hint">
              {isTouchDevice
                ? 'Swipe to browse · Pinch to zoom · Swipe down to close'
                : 'Use arrow keys to browse · Esc to close'}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
