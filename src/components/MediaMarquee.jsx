import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './MediaMarquee.css';

function getEstimatedTileWidth(width, isLogoVariant) {
  if (isLogoVariant) {
    if (width >= 1024) return 180;
    if (width >= 768) return 196;
    if (width >= 360) return 108;
    return 90;
  }
  if (width >= 1024) return 270;
  if (width >= 768) return 216;
  if (width >= 360) return 162;
  return 148;
}

function selectAdaptiveVideoSrc(item, width) {
  if (!item || item.mediaType !== 'video') return '';
  const sources = item.videoSources;
  if (!sources) return item.videoSrc || '';
  if (width >= 1024) return sources.hd720 || sources.q540 || item.videoSrc || '';
  if (width >= 768) return sources.q540 || sources.hd720 || sources.q360 || item.videoSrc || '';
  return sources.q360 || sources.q540 || item.videoSrc || '';
}

function wrapOffset(value, loopWidth) {
  if (!loopWidth || loopWidth <= 0) return 0;
  let wrapped = value % loopWidth;
  if (wrapped > 0) wrapped -= loopWidth;
  return wrapped;
}

export default function MediaMarquee({
  items = [],
  variant = 'media',
  aspectRatio = '9 / 16',
  objectFit = 'cover',
  direction = 'ltr',
  speed = 42,
  onItemClick,
  ariaLabel = 'Media showcase marquee',
  showControls = true,
  surface = 'light',
}) {
  const isLogoVariant = variant === 'logos';
  const rootRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const setRef = useRef(null);
  const videoRefs = useRef(new Map());

  const animRef = useRef(null);
  const durationRef = useRef(0);
  const offsetRef = useRef(null);
  const setWidthRef = useRef(0);
  const pitchRef = useRef(282);
  const coastRafRef = useRef(0);
  const wheelIdleTimerRef = useRef(0);
  const shouldPauseRef = useRef(false);

  const dragRef = useRef({
    pointerDown: false,
    pointerId: null,
    pointerType: 'mouse',
    startX: 0,
    startY: 0,
    startOffset: 0,
    lastX: 0,
    lastTs: 0,
    releaseVelocity: 0,
    axis: null,
    didDrag: false,
    blockNextClick: false,
  });

  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const [isManualActive, setIsManualActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Measure container width on resize & orientation change
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const updateWidth = () => {
      const w = vp.getBoundingClientRect().width || window.innerWidth;
      setViewportWidth(w);
    };
    updateWidth();

    const ro = new ResizeObserver(updateWidth);
    ro.observe(vp);
    window.addEventListener('orientationchange', updateWidth);

    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', updateWidth);
    };
  }, []);

  // Reduced motion listener
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Tab visibility listener
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Vertical IntersectionObserver so off-screen marquees & videos pause cleanly
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setInViewport(entry.isIntersecting);
      },
      { rootMargin: '140px 0px', threshold: 0.02 }
    );

    io.observe(root);
    return () => io.disconnect();
  }, []);

  const copiesNeeded = useMemo(() => {
    if (!items.length) return 1;
    const widthScale = !isLogoVariant && aspectRatio === '16 / 10' ? 1.45 : 1;
    const estTileWidth = getEstimatedTileWidth(viewportWidth, isLogoVariant) * widthScale;
    const singlePassWidth = items.length * estTileWidth;
    const minLoopTarget = Math.max(viewportWidth + estTileWidth * 2, 1600);
    return Math.min(12, Math.max(1, Math.ceil(minLoopTarget / Math.max(singlePassWidth, 120))));
  }, [items.length, viewportWidth, aspectRatio, isLogoVariant]);

  const halfSetItems = useMemo(() => {
    const list = [];
    for (let copy = 0; copy < copiesNeeded; copy += 1) {
      items.forEach((item, originalIdx) => {
        list.push({
          ...item,
          _originalIndex: originalIdx,
          _renderKey: `${item.id || originalIdx}-c${copy}`,
          _adaptiveVideoSrc: selectAdaptiveVideoSrc(item, viewportWidth),
        });
      });
    }
    return list;
  }, [items, copiesNeeded, viewportWidth]);

  // Read live offset in [-setWidth, 0] directly from WAAPI animation time
  const getLiveOffset = useCallback(() => {
    const anim = animRef.current;
    const loopWidth = setWidthRef.current;
    const dur = durationRef.current;
    if (!anim || !loopWidth || !dur || anim.playState !== 'running') {
      return offsetRef.current ?? 0;
    }
    const rawTime = Number(anim.currentTime ?? 0);
    const modTime = ((rawTime % dur) + dur) % dur;
    const frac = modTime / dur;
    const x = direction === 'rtl' ? -frac * loopWidth : -loopWidth + frac * loopWidth;
    return wrapOffset(x, loopWidth);
  }, [direction]);

  // Synchronize WAAPI timeline + CSS inline fallback to exact pixel offset
  const applyOffset = useCallback(
    (nextOffset) => {
      const loopWidth = setWidthRef.current;
      const wrapped = loopWidth > 0 ? wrapOffset(nextOffset, loopWidth) : nextOffset;
      offsetRef.current = wrapped;

      const anim = animRef.current;
      const dur = durationRef.current;
      if (anim && loopWidth > 0 && dur > 0) {
        const frac =
          direction === 'rtl'
            ? (-wrapped) / loopWidth
            : (wrapped + loopWidth) / loopWidth;
        anim.currentTime = ((frac % 1) + 1) % 1 * dur;
      } else if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${wrapped.toFixed(2)}px, 0, 0)`;
      }
    },
    [direction]
  );

  // Zero-reflow viewport-based video lifecycle using arithmetic tile coordinates
  const syncVisibleVideos = useCallback(() => {
    const vpWidth = viewportWidth || window.innerWidth;
    const pitch = Math.max(140, pitchRef.current);
    const approachMargin = Math.max(240, pitch * 1.35);
    const releaseMargin = Math.max(480, pitch * 2.4);
    const curOffset = getLiveOffset();

    const entries = Array.from(videoRefs.current.values());
    if (!inViewport || tabHidden) {
      for (let i = 0; i < entries.length; i += 1) {
        const el = entries[i].el;
        if (el && !el.paused) el.pause();
      }
      return;
    }

    const maxAttachedDecoders = 8;
    const releaseVideoElement = (el) => {
      if (!el || !el.hasAttribute('src')) return;
      el.pause();
      el.removeAttribute('src');
      el.classList.remove('kw-marquee__video--ready');
    };

    let attachedCount = 0;
    for (let i = 0; i < entries.length; i += 1) {
      const { el, slotIndex } = entries[i];
      if (!el) continue;
      const xLeft = curOffset + slotIndex * pitch;
      const xRight = xLeft + pitch;
      const isApproaching = xRight > -approachMargin && xLeft < vpWidth + approachMargin;
      const isFarOffscreen = xRight < -releaseMargin || xLeft > vpWidth + releaseMargin;

      if (!isApproaching && !el.paused) {
        el.pause();
      }
      if (isFarOffscreen && el.hasAttribute('src')) {
        releaseVideoElement(el);
      } else if (el.hasAttribute('src')) {
        attachedCount += 1;
      }
    }

    let attachedThisPass = 0;
    for (let i = 0; i < entries.length; i += 1) {
      const { el, src, slotIndex } = entries[i];
      if (!el || !src) continue;

      const xLeft = curOffset + slotIndex * pitch;
      const xRight = xLeft + pitch;
      const isPlayable = xRight > -40 && xLeft < vpWidth + 40;
      const isApproaching = xRight > -approachMargin && xLeft < vpWidth + approachMargin;
      if (!isApproaching) continue;

      if (el.getAttribute('src') !== src) {
        if (attachedThisPass >= 2) continue;
        if (attachedCount >= maxAttachedDecoders) {
          const evict = entries.find((other) => {
            if (!other.el || !other.el.hasAttribute('src')) return false;
            const oxLeft = curOffset + other.slotIndex * pitch;
            const oxRight = oxLeft + pitch;
            return oxRight <= -40 || oxLeft >= vpWidth + 40;
          });
          if (evict) {
            releaseVideoElement(evict.el);
            attachedCount = Math.max(0, attachedCount - 1);
          }
        }
        if (attachedCount < maxAttachedDecoders || isPlayable) {
          el.preload = isPlayable ? 'auto' : 'metadata';
          el.setAttribute('src', src);
          attachedCount += 1;
          attachedThisPass += 1;
        }
      }

      if (isPlayable && el.hasAttribute('src')) {
        if (el.preload !== 'auto') el.preload = 'auto';
        if (el.paused) {
          el.play().catch(() => {});
        }
      } else if (!el.paused) {
        el.pause();
      }
    }
  }, [inViewport, tabHidden, viewportWidth, getLiveOffset]);

  // Create/rebuild compositor-thread WAAPI animation when dimensions change
  useEffect(() => {
    const setEl = setRef.current;
    const trackEl = trackRef.current;
    if (!setEl || !trackEl) return;

    const rebuildAnimation = () => {
      const prevWidth = setWidthRef.current;
      const newWidth = setEl.getBoundingClientRect().width;
      if (!newWidth) return;

      const exactPitch = newWidth / Math.max(1, halfSetItems.length);
      pitchRef.current = exactPitch;

      const currentLive = getLiveOffset();
      const targetOffset =
        offsetRef.current === null || prevWidth <= 0
          ? -newWidth * 0.5
          : wrapOffset((currentLive / prevWidth) * newWidth, newWidth);

      if (animRef.current) {
        animRef.current.cancel();
        animRef.current = null;
      }

      setWidthRef.current = newWidth;
      const dur = Math.max(1000, (newWidth / Math.max(10, speed)) * 1000);
      durationRef.current = dur;

      const keyframes =
        direction === 'rtl'
          ? [
              { transform: 'translate3d(0px, 0, 0)' },
              { transform: `translate3d(${-newWidth}px, 0, 0)` },
            ]
          : [
              { transform: `translate3d(${-newWidth}px, 0, 0)` },
              { transform: 'translate3d(0px, 0, 0)' },
            ];

      const anim = trackEl.animate(keyframes, {
        duration: dur,
        iterations: Infinity,
        easing: 'linear',
        fill: 'both',
      });
      anim.pause();
      animRef.current = anim;

      applyOffset(targetOffset);
      if (!shouldPauseRef.current) {
        anim.play();
      }
      syncVisibleVideos();
    };

    rebuildAnimation();
    const ro = new ResizeObserver(rebuildAnimation);
    ro.observe(setEl);

    return () => {
      ro.disconnect();
      if (animRef.current) {
        offsetRef.current = getLiveOffset();
        animRef.current.cancel();
        animRef.current = null;
      }
    };
  }, [
    halfSetItems,
    direction,
    speed,
    getLiveOffset,
    applyOffset,
    syncVisibleVideos,
  ]);

  // Play / pause compositor animation cleanly on manual interaction or visibility without jumps
  useEffect(() => {
    const shouldPause =
      isDragging || isManualActive || tabHidden || !inViewport || prefersReduced || items.length === 0;
    shouldPauseRef.current = shouldPause;

    const anim = animRef.current;
    if (!anim) return;

    if (shouldPause) {
      if (anim.playState === 'running') {
        offsetRef.current = getLiveOffset();
        anim.pause();
        applyOffset(offsetRef.current);
      }
    } else if (anim.playState !== 'running') {
      applyOffset(offsetRef.current ?? -setWidthRef.current * 0.5);
      anim.play();
    }
  }, [
    isDragging,
    isManualActive,
    tabHidden,
    inViewport,
    prefersReduced,
    items.length,
    getLiveOffset,
    applyOffset,
  ]);

  // Decoupled video sync interval
  useEffect(() => {
    syncVisibleVideos();
    if (!inViewport || tabHidden) return;
    const id = window.setInterval(syncVisibleVideos, 420);
    return () => window.clearInterval(id);
  }, [inViewport, tabHidden, syncVisibleVideos]);

  // Helper to run short smooth momentum coast after fling/wheel then hand off back to compositor WAAPI
  const startMomentumCoast = useCallback(
    (initialVel) => {
      window.cancelAnimationFrame(coastRafRef.current);
      if (Math.abs(initialVel) < 25) {
        setIsManualActive(false);
        return;
      }

      setIsManualActive(true);
      let vel = initialVel;
      let lastTs = performance.now();

      const stepCoast = (now) => {
        const dt = Math.min(0.04, Math.max(0, (now - lastTs) / 1000));
        lastTs = now;

        const targetVel = prefersReduced ? 0 : direction === 'rtl' ? -speed : speed;
        vel += (targetVel - vel) * (1 - Math.exp(-7 * dt));

        const nextOffset = (offsetRef.current ?? 0) + vel * dt;
        applyOffset(nextOffset);

        if (Math.abs(vel - targetVel) <= Math.max(6, speed * 0.15)) {
          setIsManualActive(false);
          syncVisibleVideos();
          return;
        }
        coastRafRef.current = window.requestAnimationFrame(stepCoast);
      };

      coastRafRef.current = window.requestAnimationFrame(stepCoast);
    },
    [direction, speed, prefersReduced, applyOffset, syncVisibleVideos]
  );

  useEffect(() => {
    return () => window.cancelAnimationFrame(coastRafRef.current);
  }, []);

  // Capture horizontal wheel / trackpad scroll without blocking vertical website scroll
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const onWheel = (e) => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const isHorizontalIntent = absX > absY || (e.shiftKey && absY > 0);
      if (!isHorizontalIntent) return;

      const rawDelta = absX > absY ? e.deltaX : e.deltaY;
      const unitScale =
        e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? viewportWidth : 1;
      const deltaPx = rawDelta * unitScale;
      if (Math.abs(deltaPx) < 0.5) return;

      e.preventDefault();
      window.cancelAnimationFrame(coastRafRef.current);

      const live = getLiveOffset();
      setIsManualActive(true);
      applyOffset(live - deltaPx);

      window.clearTimeout(wheelIdleTimerRef.current);
      wheelIdleTimerRef.current = window.setTimeout(() => {
        startMomentumCoast(-deltaPx * 6);
      }, 110);
    };

    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      vp.removeEventListener('wheel', onWheel);
      window.clearTimeout(wheelIdleTimerRef.current);
    };
  }, [viewportWidth, getLiveOffset, applyOffset, startMomentumCoast]);

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

    window.cancelAnimationFrame(coastRafRef.current);
    const live = getLiveOffset();
    offsetRef.current = live;

    dragRef.current = {
      pointerDown: true,
      pointerId: e.pointerId,
      pointerType: e.pointerType || 'mouse',
      startX: e.clientX,
      startY: e.clientY,
      startOffset: live,
      lastX: e.clientX,
      lastTs: performance.now(),
      releaseVelocity: 0,
      axis: null,
      didDrag: false,
      blockNextClick: false,
    };
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.pointerDown || e.pointerId !== drag.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (drag.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) {
        drag.axis = 'y';
        drag.pointerDown = false;
        setIsDragging(false);
        return;
      }
      drag.axis = 'x';
      drag.didDrag = true;
      drag.startOffset = getLiveOffset();
      setIsDragging(true);
      try {
        viewportRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer already inactive
      }
    }

    if (drag.axis === 'x') {
      const now = performance.now();
      const segDt = Math.max(0.008, (now - drag.lastTs) / 1000);
      const instantVel = (e.clientX - drag.lastX) / segDt;
      drag.releaseVelocity = Math.max(-1800, Math.min(1800, instantVel));
      drag.lastX = e.clientX;
      drag.lastTs = now;

      applyOffset(drag.startOffset + dx);
    }
  };

  const finishDrag = (e) => {
    const drag = dragRef.current;
    if (!drag.pointerDown && !isDragging) return;

    const wasDragged = drag.didDrag;
    const releaseVel = drag.releaseVelocity;

    if (wasDragged) {
      drag.blockNextClick = true;
      window.setTimeout(() => {
        dragRef.current.blockNextClick = false;
      }, 180);
    }
    drag.pointerDown = false;
    drag.axis = null;
    setIsDragging(false);

    if (e?.pointerId !== undefined) {
      try {
        if (viewportRef.current?.hasPointerCapture(e.pointerId)) {
          viewportRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore capture release errors
      }
    }

    if (wasDragged) {
      startMomentumCoast(releaseVel);
    }
    syncVisibleVideos();
  };

  const handleStep = (stepDir) => {
    const loopWidth = setWidthRef.current;
    if (!loopWidth) return;
    window.cancelAnimationFrame(coastRafRef.current);
    const live = getLiveOffset();
    applyOffset(live + stepDir * pitchRef.current);
    syncVisibleVideos();
  };

  const handleTileClick = (e, item) => {
    const drag = dragRef.current;
    if (drag.didDrag || drag.blockNextClick) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (onItemClick) {
      onItemClick(item, item._originalIndex);
    }
  };

  const setVideoRef = (key, src, slotIndex) => (node) => {
    if (node) {
      videoRefs.current.set(key, { el: node, src, slotIndex });
    } else {
      videoRefs.current.delete(key);
    }
  };

  if (!items.length) return null;

  const widthScale = !isLogoVariant && aspectRatio === '16 / 10' ? 1.45 : 1;

  return (
    <div
      ref={rootRef}
      className={`kw-marquee kw-marquee--${surface} ${
        isLogoVariant ? 'kw-marquee--logos' : ''
      }`}
      style={{
        '--kw-marquee-aspect': aspectRatio,
        '--kw-marquee-width-scale': widthScale,
      }}
    >
      {showControls && !isLogoVariant && (
        <div className="kw-container kw-marquee__toolbar">
          <div className="kw-marquee__controls">
            <button
              type="button"
              onClick={() => handleStep(1)}
              className="kw-marquee__ctrl-btn"
              aria-label="Previous media item"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              className="kw-marquee__ctrl-btn"
              aria-label="Next media item"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div
        ref={viewportRef}
        className={`kw-marquee__viewport ${isDragging ? 'kw-marquee__viewport--dragging' : ''}`}
        role="region"
        aria-label={ariaLabel}
        onMouseLeave={() => finishDrag()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div ref={trackRef} className="kw-marquee__track">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              ref={dupIdx === 0 ? setRef : undefined}
              className="kw-marquee__set"
              aria-hidden={dupIdx === 1 ? 'true' : undefined}
            >
              {halfSetItems.map((item, idxInHalf) => {
                const slotIndex = dupIdx * halfSetItems.length + idxInHalf;
                const videoKey = `${dupIdx}-${item._renderKey}`;
                if (isLogoVariant) {
                  return (
                    <div key={videoKey} className="kw-marquee__item kw-marquee__item--logo">
                      <div className="kw-marquee__logo-slot">
                        {item.logoSrc ? (
                          <img
                            src={item.logoSrc}
                            alt={dupIdx === 1 ? '' : item.name}
                            loading="eager"
                            decoding="async"
                            draggable={false}
                            className="kw-marquee__logo-img"
                          />
                        ) : (
                          <span className="kw-marquee__logo-wordmark">
                            {item.name}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={videoKey} className="kw-marquee__item">
                    <button
                      type="button"
                      className={`kw-marquee__tile ${
                        objectFit === 'contain' ? 'kw-marquee__tile--contain' : ''
                      }`}
                      onClick={(e) => handleTileClick(e, item)}
                      tabIndex={dupIdx === 1 ? -1 : 0}
                      aria-label={`Open ${item.title || 'media item'}`}
                    >
                      <div className="kw-marquee__media-box">
                        {item.thumbnail && (
                          <img
                            src={item.thumbnail}
                            alt={dupIdx === 1 ? '' : item.title || ''}
                            loading={items.length <= 18 ? 'eager' : 'lazy'}
                            decoding="async"
                            draggable={false}
                            className="kw-marquee__media kw-marquee__poster"
                          />
                        )}
                        {item.mediaType === 'video' && item._adaptiveVideoSrc && (
                          <video
                            ref={setVideoRef(videoKey, item._adaptiveVideoSrc, slotIndex)}
                            muted
                            loop
                            playsInline
                            preload="none"
                            draggable={false}
                            onLoadedData={(e) => {
                              e.currentTarget.classList.add('kw-marquee__video--ready');
                            }}
                            className="kw-marquee__media kw-marquee__video"
                          />
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
