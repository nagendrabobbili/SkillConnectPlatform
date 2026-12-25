import { useEffect, useRef } from 'react';

/**
 * Lightweight, GPU-accelerated ambient background for SkillConnect.
 * Renders a slowly drifting engineering grid and restrained navy/orange glow accents
 * that respond smoothly to mouse movement on desktop while honoring reduced motion.
 */
export default function AmbientBackground() {
  const layerRef = useRef(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = null;
    let targetX = 0;
    let targetY = 0;

    function applyOffset() {
      document.documentElement.style.setProperty('--mx', `${targetX.toFixed(1)}px`);
      document.documentElement.style.setProperty('--my', `${targetY.toFixed(1)}px`);
      rafId = null;
    }

    function handleMove(event) {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      targetX = ((event.clientX - cx) / cx) * 28;
      targetY = ((event.clientY - cy) / cy) * 20;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyOffset);
      }
    }

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={layerRef} className="ambient-bg" aria-hidden="true">
      <div className="ambient-grid" />
      <div className="ambient-orb ambient-orb-navy" />
      <div className="ambient-orb ambient-orb-orange" />
      <div className="ambient-orb ambient-orb-mid" />
    </div>
  );
}
