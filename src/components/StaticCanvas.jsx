import { useEffect, useRef } from 'react';

/**
 * Procedural analog static / film-grain canvas.
 * Gives the portfolio its quiet "still static" texture while subtly
 * reacting to cursor movement when intensity is enabled.
 */
export default function StaticCanvas({ intensity = 'subtle', theme = 'paper' }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (intensity === 'off' || prefersReduced) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    // Low-res offscreen tile scaled up slightly for crisp risograph / CRT grain
    const scale = 3;
    let width = 0;
    let height = 0;
    let animId = 0;
    let lastTick = 0;

    const resize = () => {
      width = Math.max(160, Math.floor(window.innerWidth / scale));
      height = Math.max(120, Math.floor(window.innerHeight / scale));
      canvas.width = width;
      canvas.height = height;
    };

    const handleMove = (e) => {
      pointerRef.current = {
        x: e.clientX / scale,
        y: e.clientY / scale,
        active: true,
      };
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handleMove, { passive: true });

    const baseAlpha = intensity === 'high' ? 22 : 10;
    const frameInterval = intensity === 'high' ? 75 : 130;

    const draw = (now) => {
      animId = requestAnimationFrame(draw);
      if (now - lastTick < frameInterval) return;
      lastTick = now;

      const img = ctx.createImageData(width, height);
      const buf = img.data;
      const isDark = theme === 'signal';
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const hasPointer = pointerRef.current.active;

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const n = Math.random();
          // Slight static shimmer boost near pointer
          let boost = 0;
          if (hasPointer) {
            const dx = x - px;
            const dy = y - py;
            const distSq = dx * dx + dy * dy;
            if (distSq < 1800) {
              boost = Math.floor((1 - distSq / 1800) * 18);
            }
          }

          if (n > 0.56) {
            const shade = isDark ? 235 : 22;
            buf[i] = shade;
            buf[i + 1] = shade;
            buf[i + 2] = shade;
            buf[i + 3] = Math.min(48, Math.floor((n - 0.56) * baseAlpha * 2.2) + boost);
          } else {
            buf[i + 3] = 0;
          }
        }
      }

      ctx.putImageData(img, 0, 0);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
    };
  }, [intensity, theme]);

  if (intensity === 'off') return null;

  return <canvas ref={canvasRef} className="static-canvas" aria-hidden="true" />;
}
