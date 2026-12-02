import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ARC_RADIUS = 5.4;
const PANEL_STEP_RAD = 0.44;
const PANEL_WIDTH = 1.95;
const PANEL_HEIGHT = 2.45;

/**
 * Creates a gently curved vertical photo plane bent along a concave cylinder arc.
 */
function createCurvedPanelGeometry(width, height, radius, segments = 24) {
  const geometry = new THREE.PlaneGeometry(width, height, segments, 1);
  const pos = geometry.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const theta = x / radius;
    const curvedX = Math.sin(theta) * radius;
    const curvedZ = radius - Math.cos(theta) * radius;
    pos.setX(i, curvedX);
    pos.setZ(i, -curvedZ);
  }

  geometry.computeVertexNormals();
  return geometry;
}

function drawSpecimenCanvas(story, loadedImage = null) {
  const width = 512;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm off-white paper mat
  ctx.fillStyle = '#f7f4ec';
  ctx.fillRect(0, 0, width, height);

  // Subtle green hairline mat frame
  ctx.strokeStyle = 'rgba(27, 65, 66, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  const imageBoxX = 28;
  const imageBoxY = 28;
  const imageBoxW = width - 56;
  const imageBoxH = height - 134;

  if (loadedImage) {
    // Cover crop inside inner frame
    const imgRatio = loadedImage.width / Math.max(1, loadedImage.height);
    const boxRatio = imageBoxW / imageBoxH;
    let drawW = imageBoxW;
    let drawH = imageBoxH;
    let offsetX = 0;
    let offsetY = 0;

    if (imgRatio > boxRatio) {
      drawW = imageBoxH * imgRatio;
      offsetX = -(drawW - imageBoxW) / 2;
    } else {
      drawH = imageBoxW / imgRatio;
      offsetY = -(drawH - imageBoxH) / 2;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(imageBoxX, imageBoxY, imageBoxW, imageBoxH);
    ctx.clip();
    ctx.drawImage(loadedImage, imageBoxX + offsetX, imageBoxY + offsetY, drawW, drawH);
    ctx.restore();
  } else {
    // Matte linen plate fallback
    ctx.fillStyle = '#ede8dc';
    ctx.fillRect(imageBoxX, imageBoxY, imageBoxW, imageBoxH);

    ctx.strokeStyle = 'rgba(27, 65, 66, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(imageBoxX + 16, imageBoxY + 16, imageBoxW - 32, imageBoxH - 32);

    ctx.fillStyle = '#1b4142';
    ctx.font = '600 18px sans-serif';
    ctx.fillText((story.bookNumber || 'BOOK').toUpperCase(), imageBoxX + 34, imageBoxY + 56);

    ctx.fillStyle = '#0f2627';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText(
      story.chapters?.[0]?.title || 'Chapter I',
      imageBoxX + 34,
      imageBoxY + imageBoxH - 42,
      imageBoxW - 68
    );
  }

  // Footer caption strip on warm paper mat
  ctx.fillStyle = '#1b4142';
  ctx.font = '600 16px sans-serif';
  ctx.fillText(
    [story.bookNumber, story.location].filter(Boolean).join(' · ').toUpperCase(),
    28,
    height - 64,
    width - 56
  );

  ctx.fillStyle = '#0f2627';
  ctx.font = '500 28px Georgia, serif';
  ctx.fillText(story.title || 'Wedding Story', 28, height - 30, width - 56);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function CurvedStoryPanel({
  story,
  index,
  geometry,
  onSelect,
  isDraggingRef,
}) {
  const [texture, setTexture] = useState(() => drawSpecimenCanvas(story));
  const [hovered, setHovered] = useState(false);

  const imageUrl = story.coverUrl || story.chapters?.[0]?.imageUrl || '';

  useEffect(() => {
    let cancelled = false;
    const baseTexture = drawSpecimenCanvas(story);
    setTexture(baseTexture);

    if (!imageUrl) {
      return () => {
        baseTexture?.dispose();
      };
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const photoTexture = drawSpecimenCanvas(story, img);
        if (photoTexture) {
          setTexture((prev) => {
            prev?.dispose();
            return photoTexture;
          });
        }
      } catch {
        // Keep specimen texture if canvas becomes tainted
      }
    };
    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [story, imageUrl]);

  const angle = index * PANEL_STEP_RAD;
  const x = Math.sin(angle) * ARC_RADIUS;
  const z = ARC_RADIUS - Math.cos(angle) * ARC_RADIUS;

  return (
    <mesh
      geometry={geometry}
      position={[x, hovered ? 0.06 : 0, -z]}
      rotation={[0, -angle, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!isDraggingRef.current) {
          onSelect(story);
        }
      }}
    >
      {texture && (
        <meshBasicMaterial map={texture} side={THREE.DoubleSide} toneMapped={false} />
      )}
    </mesh>
  );
}

function CurvedWallRig({
  stories,
  targetIndexRef,
  dragOffsetRef,
  isDraggingRef,
  onActiveIndexChange,
  onSelectStory,
}) {
  const groupRef = useRef(null);
  const currentAngleRef = useRef(0);
  const lastReportedRef = useRef(0);

  const panelGeometry = useMemo(
    () => createCurvedPanelGeometry(PANEL_WIDTH, PANEL_HEIGHT, ARC_RADIUS),
    []
  );

  useEffect(() => {
    return () => {
      panelGeometry.dispose();
    };
  }, [panelGeometry]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const maxIndex = Math.max(0, stories.length - 1);
    const targetAngle =
      -targetIndexRef.current * PANEL_STEP_RAD + dragOffsetRef.current;

    currentAngleRef.current = THREE.MathUtils.damp(
      currentAngleRef.current,
      targetAngle,
      7.5,
      dt
    );

    group.rotation.y = currentAngleRef.current;
    // Pivot around the center of the arc so panels sweep smoothly across front center
    const centerIndex = Math.round(
      Math.max(0, Math.min(maxIndex, -currentAngleRef.current / PANEL_STEP_RAD))
    );
    if (centerIndex !== lastReportedRef.current) {
      lastReportedRef.current = centerIndex;
      onActiveIndexChange(centerIndex);
    }
  });

  return (
    <group position={[0, 0, ARC_RADIUS]}>
      <group ref={groupRef}>
        {stories.map((story, idx) => (
          <CurvedStoryPanel
            key={story.id}
            story={story}
            index={idx}
            geometry={panelGeometry}
            onSelect={onSelectStory}
            isDraggingRef={isDraggingRef}
          />
        ))}
      </group>
    </group>
  );
}

export default function FeaturedStoriesWall3D({
  stories,
  isActive,
  isTouchDevice,
  onSelectStory,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const targetIndexRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const isDraggingRef = useRef(false);
  const pointerStateRef = useRef({
    down: false,
    startX: 0,
    lastX: 0,
    moved: 0,
  });

  useEffect(() => {
    return () => {
      document.body.style.cursor = '';
    };
  }, []);

  const stepToIndex = (nextIdx) => {
    const clamped = Math.max(0, Math.min(stories.length - 1, nextIdx));
    targetIndexRef.current = clamped;
    dragOffsetRef.current = 0;
    setActiveIndex(clamped);
  };

  const handlePointerDown = (event) => {
    pointerStateRef.current = {
      down: true,
      startX: event.clientX,
      lastX: event.clientX,
      moved: 0,
    };
    isDraggingRef.current = false;
  };

  const handlePointerMove = (event) => {
    const p = pointerStateRef.current;
    if (!p.down) return;
    const dx = event.clientX - p.lastX;
    p.lastX = event.clientX;
    p.moved += Math.abs(dx);
    if (p.moved > 8) {
      isDraggingRef.current = true;
    }

    const maxDrag = stories.length * PANEL_STEP_RAD * 0.4;
    const nextOffset = dragOffsetRef.current + dx * 0.0028;
    dragOffsetRef.current = Math.max(-maxDrag, Math.min(maxDrag, nextOffset));
  };

  const handlePointerUp = () => {
    const p = pointerStateRef.current;
    if (!p.down) return;
    p.down = false;

    const currentFloat =
      targetIndexRef.current - dragOffsetRef.current / PANEL_STEP_RAD;
    const snapped = Math.max(
      0,
      Math.min(stories.length - 1, Math.round(currentFloat))
    );
    targetIndexRef.current = snapped;
    dragOffsetRef.current = 0;
    setActiveIndex(snapped);

    window.setTimeout(() => {
      isDraggingRef.current = false;
    }, 40);
  };

  const activeStory = stories[activeIndex] || stories[0];

  return (
    <div className="wall-3d">
      <div
        className="wall-3d__stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        role="region"
        aria-label="Interactive 3D curved featured stories wall"
      >
        <Canvas
          dpr={isTouchDevice ? [1, 1.25] : [1, 1.5]}
          frameloop={isActive ? 'always' : 'never'}
          camera={{ position: [0, 0, 4.15], fov: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', touchAction: 'pan-y' }}
        >
          <CurvedWallRig
            stories={stories}
            targetIndexRef={targetIndexRef}
            dragOffsetRef={dragOffsetRef}
            isDraggingRef={isDraggingRef}
            onActiveIndexChange={setActiveIndex}
            onSelectStory={onSelectStory}
          />
        </Canvas>
      </div>

      {activeStory && (
        <div className="container wall-3d__footer">
          <div className="wall-3d__meta-wrap">
            <p className="wall-3d__meta">
              {[activeStory.bookNumber, activeStory.location, activeStory.dateLabel]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <h3 className="wall-3d__story-title">{activeStory.title}</h3>
          </div>

          <div className="wall-3d__actions">
            <div className="wall-3d__nav-group">
              <button
                type="button"
                className="wall-nav-btn wall-nav-btn--dark"
                onClick={() => stepToIndex(activeIndex - 1)}
                disabled={activeIndex <= 0}
                aria-label="Previous featured story"
              >
                &larr;
              </button>
              <span className="wall-counter wall-counter--dark">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(stories.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="wall-nav-btn wall-nav-btn--dark"
                onClick={() => stepToIndex(activeIndex + 1)}
                disabled={activeIndex >= stories.length - 1}
                aria-label="Next featured story"
              >
                &rarr;
              </button>
            </div>

            <Link
              to={`/wedding-stories/${activeStory.slug}`}
              className="wall-3d__open-link"
            >
              Open story &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
