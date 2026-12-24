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
  isCrystal: boolean;
  angle: number;
  spin: number;
}

/**
 * Festive background Canvas snowfall overlay.
 * Layered with soft snow dots and occasional delicate 6-spoke crystals behind the cards (z-10)
 * so the holiday atmosphere feels lively without ever interfering with Bopomofo readability.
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

    // Lively yet graceful layered snowfall
    const count = Math.min(72, Math.max(38, Math.floor(width / 20)));
    const flakes: Snowflake[] = Array.from({ length: count }, (_, idx) => {
      const r = 1.4 + Math.random() * 2.9;
      const isCrystal = idx % 6 === 0 && r > 2.6;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        speedY: 0.34 + (r / 4.3) * 0.72 + Math.random() * 0.16,
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.006 + Math.random() * 0.012,
        driftAmp: 0.22 + Math.random() * 0.42,
        opacity: 0.24 + Math.random() * 0.34,
        isCrystal,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015,
      };
    });

    const drawCrystal = (f: Snowflake) => {
      const arm = f.r * 1.45;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.strokeStyle = darkMode
        ? `rgba(248, 244, 232, ${Math.min(0.7, f.opacity + 0.08)})`
        : `rgba(148, 174, 188, ${Math.min(0.55, f.opacity + 0.05)})`;
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-arm, 0);
        ctx.lineTo(arm, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.driftPhase += f.driftSpeed;
        f.x += Math.sin(f.driftPhase) * f.driftAmp;
        if (f.isCrystal) {
          f.angle += f.spin;
        }

        if (f.y > height + f.r * 3) {
          f.y = -f.r * 3;
          f.x = Math.random() * width;
        }
        if (f.x > width + 12) f.x = -12;
        if (f.x < -12) f.x = width + 12;

        if (f.isCrystal) {
          drawCrystal(f);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          if (darkMode) {
            ctx.fillStyle = `rgba(248, 244, 232, ${Math.min(0.68, f.opacity + 0.06)})`;
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.88, f.opacity + 0.34)})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(150, 172, 184, ${Math.min(0.45, f.opacity * 0.65)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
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
