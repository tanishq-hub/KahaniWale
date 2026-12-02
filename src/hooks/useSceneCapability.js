import { useEffect, useMemo, useState } from 'react';
import { useMotionPreferences } from './useMotionPreferences';

function detectWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareRenderer: true };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('experimental-webgl', { failIfMajorPerformanceCaveat: true });
    if (!gl) {
      return { supported: false, isSoftwareRenderer: true };
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = String(
        gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? ''
      ).toLowerCase();
      if (
        renderer.includes('swiftshader') ||
        renderer.includes('llvmpipe') ||
        renderer.includes('software')
      ) {
        return { supported: true, isSoftwareRenderer: true };
      }
    }

    return { supported: true, isSoftwareRenderer: false };
  } catch {
    return { supported: false, isSoftwareRenderer: true };
  }
}

function detectWeakDevice(isTouchDevice, isSoftwareRenderer) {
  if (typeof navigator === 'undefined') return true;
  if (isSoftwareRenderer) return true;

  const cores = navigator.hardwareConcurrency;
  if (typeof cores === 'number' && cores > 0) {
    if (cores <= 2 || (isTouchDevice && cores <= 4)) {
      return true;
    }
  }

  const memory = navigator.deviceMemory;
  if (typeof memory === 'number' && memory > 0) {
    if (memory <= 2 || (isTouchDevice && memory <= 3)) {
      return true;
    }
  }

  const connection =
    navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (connection?.saveData) {
    return true;
  }
  if (
    typeof connection?.effectiveType === 'string' &&
    ['slow-2g', '2g', '3g'].includes(connection.effectiveType)
  ) {
    return true;
  }

  return false;
}

/**
 * Determines whether the device can smoothly render 3D scenes,
 * or should fall back to a lightweight 2D layout on weak phones, slow networks,
 * software WebGL renderers, or prefers-reduced-motion.
 */
export function useSceneCapability() {
  const { prefersReducedMotion, isTouchDevice } = useMotionPreferences();
  const [hasWebGL, setHasWebGL] = useState(false);
  const [isWeakDevice, setIsWeakDevice] = useState(true);

  useEffect(() => {
    const { supported, isSoftwareRenderer } = detectWebGLSupport();
    setHasWebGL(supported);
    setIsWeakDevice(detectWeakDevice(isTouchDevice, isSoftwareRenderer));
  }, [isTouchDevice]);

  return useMemo(() => {
    const canRender3D = hasWebGL && !isWeakDevice && !prefersReducedMotion;
    return {
      canRender3D,
      hasWebGL,
      isWeakDevice,
      isTouchDevice,
      prefersReducedMotion,
    };
  }, [hasWebGL, isWeakDevice, isTouchDevice, prefersReducedMotion]);
}
