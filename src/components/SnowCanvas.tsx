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
 * Lightweight full-screen Canvas gentle snowfall overlay.
 * Automatically respects prefers-reduced-motion and pauses cleanly when disabled.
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

    const count = Math.min(62, Math.max(30, Math.floor(width / 24)));
    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 2 + Math.random() * 4.2,
      speedY: 0.45 + Math.random() * 0.95,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.008 + Math.random() * 0.015,
      driftAmp: 0.3 + Math.random() * 0.65,
      opacity: 0.35 + Math.random() * 0.5,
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
        // On cream light paper, subtle warm-frost white with delicate blue-slate rim reads cleanly
        if (darkMode) {
          ctx.fillStyle = `rgba(248, 244, 232, ${f.opacity})`;
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.92, f.opacity + 0.2)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(182, 198, 206, ${f.opacity * 0.6})`;
          ctx.lineWidth = 0.85;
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
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
};
