import React, { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  enabled: boolean;
  darkMode: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
  opacity: number;
}

/**
 * Ultra-subtle background Canvas snowfall overlay.
 * Kept intentionally delicate and placed behind the main cards (z-10) so it never distracts
 * from Bopomofo readability while preserving warm Christmas atmosphere.
 */
export const SnowCanvas: React.FC<SnowCanvasProps> = ({ enabled, darkMode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const setupSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();
    window.addEventListener('resize', setupSize);

    // Subtle, sparse, slow-drifting snow dust
    const count = Math.min(26, Math.max(14, Math.floor(width / 58)));
    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 1.8,
      speedY: 0.22 + Math.random() * 0.42,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.005 + Math.random() * 0.009,
      driftAmp: 0.14 + Math.random() * 0.28,
      opacity: 0.12 + Math.random() * 0.18,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.driftPhase += f.driftSpeed;
        f.x += Math.sin(f.driftPhase) * f.driftAmp;

        if (f.y > height + f.r * 2) {
          f.y = -f.r * 2;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (darkMode) {
          ctx.fillStyle = `rgba(248, 244, 232, ${f.opacity})`;
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.45, f.opacity + 0.14)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(176, 188, 192, ${f.opacity * 0.35})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', setupSize);
    };
  }, [enabled, darkMode]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10"
    />
  );
};
