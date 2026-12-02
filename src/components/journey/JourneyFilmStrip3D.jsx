import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function FilmStripPath({ progressRef, milestoneCount }) {
  const groupRef = useRef(null);
  const markerRef = useRef(null);
  const smoothedProgressRef = useRef(0);

  const { curve, ribbonGeo, sprocketPositions } = useMemo(() => {
    const pts = [
      new THREE.Vector3(-7.5, -0.35, -0.6),
      new THREE.Vector3(-3.8, 0.25, 0.35),
      new THREE.Vector3(0, -0.15, 0.65),
      new THREE.Vector3(3.8, 0.3, 0.2),
      new THREE.Vector3(7.5, -0.25, -0.5),
    ];
    const spline = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(spline, 96, 0.045, 8, false);

    const sprockets = [];
    const tickCount = Math.max(18, milestoneCount * 5);
    for (let i = 0; i <= tickCount; i += 1) {
      const t = i / tickCount;
      const point = spline.getPointAt(t);
      const tangent = spline.getTangentAt(t);
      sprockets.push({ point, tangent, t });
    }

    return { curve: spline, ribbonGeo: tube, sprocketPositions: sprockets };
  }, [milestoneCount]);

  useEffect(() => {
    return () => {
      ribbonGeo.dispose();
    };
  }, [ribbonGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = Math.max(0, Math.min(1, progressRef.current || 0));
    smoothedProgressRef.current = THREE.MathUtils.damp(
      smoothedProgressRef.current,
      target,
      6.5,
      dt
    );

    if (groupRef.current) {
      // Gentle horizontal film-strip drift opposite scroll progress
      groupRef.current.position.x = (0.5 - smoothedProgressRef.current) * 2.2;
      groupRef.current.rotation.y = (smoothedProgressRef.current - 0.5) * 0.14;
    }

    if (markerRef.current) {
      const p = curve.getPointAt(smoothedProgressRef.current);
      markerRef.current.position.copy(p);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main film-strip rail */}
      <mesh geometry={ribbonGeo}>
        <meshBasicMaterial color="#1b4142" transparent opacity={0.45} />
      </mesh>

      {/* Film-strip sprocket frame ticks */}
      {sprocketPositions.map((item, idx) => (
        <mesh
          key={idx}
          position={[item.point.x, item.point.y + (idx % 2 === 0 ? 0.14 : -0.14), item.point.z]}
        >
          <boxGeometry args={[0.07, 0.04, 0.02]} />
          <meshBasicMaterial color="#3c595a" transparent opacity={0.5} />
        </mesh>
      ))}

      {/* Active gold marker traveling along the 3D film path */}
      <mesh ref={markerRef}>
        <sphereGeometry args={[0.13, 20, 20]} />
        <meshBasicMaterial color="#c99a49" />
      </mesh>
    </group>
  );
}

/**
 * Light 3D film-strip path rendered behind the desktop horizontal timeline.
 */
export default function JourneyFilmStrip3D({ progressRef, milestoneCount, isActive }) {
  return (
    <div className="journey-3d-backdrop" aria-hidden="true">
      <Canvas
        dpr={[1, 1.35]}
        frameloop={isActive ? 'always' : 'never'}
        camera={{ position: [0, 0.1, 6.2], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <FilmStripPath progressRef={progressRef} milestoneCount={milestoneCount} />
      </Canvas>
    </div>
  );
}
