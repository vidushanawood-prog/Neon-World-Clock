import React, { useEffect, useRef } from 'react';

export interface CyberpunkThemePalette {
  primaryRgb: string;
  secondaryRgb: string;
  glowRgb: string;
}

interface CyberpunkCanvasBackdropProps {
  palette: CyberpunkThemePalette;
  intensity?: number;
}

interface DataParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  useSecondary: boolean;
}

/**
 * 60fps HTML5 Canvas Cyberpunk Perspective Grid & Neon Particle Field.
 * Respects prefers-reduced-motion and dynamically transitions neon hue per slide.
 */
export const CyberpunkCanvasBackdrop: React.FC<CyberpunkCanvasBackdropProps> = ({
  palette,
  intensity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef<CyberpunkThemePalette>(palette);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particleCount = width < 768 ? 28 : 54;
    const particles: DataParticle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.22 - Math.random() * 0.45,
      size: 1.2 + Math.random() * 2.1,
      alpha: 0.2 + Math.random() * 0.55,
      useSecondary: i % 3 === 0,
    }));

    let gridOffset = 0;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (width <= 0 || height <= 0) return;
      pointerRef.current = {
        x: e.clientX / width,
        y: e.clientY / height,
      };
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const drawFrame = (advance: boolean) => {
      const { primaryRgb, secondaryRgb, glowRgb } = paletteRef.current;
      ctx.clearRect(0, 0, width, height);

      // Base deep void obsidian backdrop
      ctx.fillStyle = '#050711';
      ctx.fillRect(0, 0, width, height);

      // Subtle parallax neon atmospheric bloom
      const px = (pointerRef.current.x - 0.5) * 44;
      const py = (pointerRef.current.y - 0.5) * 28;

      const topBloom = ctx.createRadialGradient(
        width * 0.22 + px,
        height * 0.14 + py,
        0,
        width * 0.22 + px,
        height * 0.14 + py,
        Math.max(width, height) * 0.58
      );
      topBloom.addColorStop(0, `rgba(${primaryRgb}, ${0.18 * intensity})`);
      topBloom.addColorStop(0.5, `rgba(${primaryRgb}, ${0.05 * intensity})`);
      topBloom.addColorStop(1, 'rgba(5, 7, 17, 0)');
      ctx.fillStyle = topBloom;
      ctx.fillRect(0, 0, width, height);

      const rightBloom = ctx.createRadialGradient(
        width * 0.82 - px * 0.7,
        height * 0.76 - py * 0.7,
        0,
        width * 0.82 - px * 0.7,
        height * 0.76 - py * 0.7,
        Math.max(width, height) * 0.52
      );
      rightBloom.addColorStop(0, `rgba(${secondaryRgb}, ${0.15 * intensity})`);
      rightBloom.addColorStop(0.55, `rgba(${secondaryRgb}, ${0.04 * intensity})`);
      rightBloom.addColorStop(1, 'rgba(5, 7, 17, 0)');
      ctx.fillStyle = rightBloom;
      ctx.fillRect(0, 0, width, height);

      // Perspective Cyberpunk Floor Grid
      const horizonY = height * 0.64;
      const vanishX = width * 0.5 + px * 0.9;

      // Horizon laser hairline
      const horizonGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
      horizonGrad.addColorStop(0, 'rgba(0,0,0,0)');
      horizonGrad.addColorStop(0.2, `rgba(${primaryRgb}, 0.22)`);
      horizonGrad.addColorStop(0.5, `rgba(${glowRgb}, 0.55)`);
      horizonGrad.addColorStop(0.8, `rgba(${secondaryRgb}, 0.22)`);
      horizonGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Perspective radiating vertical grid lines
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, width, height - horizonY);
      ctx.clip();

      const verticalCount = 18;
      const spread = width * 1.45;
      for (let i = -verticalCount; i <= verticalCount; i++) {
        const bottomX = vanishX + (i / verticalCount) * spread;
        const distNorm = Math.abs(i) / verticalCount;
        const alpha = Math.max(0.03, (1 - distNorm * 0.78) * 0.22 * intensity);
        ctx.strokeStyle = `rgba(${primaryRgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(bottomX, height + 20);
        ctx.stroke();
      }

      // Exponentially spaced horizontal grid lines moving toward viewer
      if (advance) {
        gridOffset = (gridOffset + 0.0085) % 1;
      }
      const horizontalLines = 13;
      const floorHeight = height - horizonY;
      for (let i = 0; i < horizontalLines; i++) {
        const t = (i + gridOffset) / horizontalLines;
        const eased = t * t * t;
        const y = horizonY + eased * floorHeight;
        const alpha = Math.min(0.32, eased * 0.34 * intensity);
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(${secondaryRgb}, ${(alpha * 0.85).toFixed(3)})`
            : `rgba(${primaryRgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = eased > 0.55 ? 1.2 : 0.9;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Subtle rising neon particles & geometric micro-sparks
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (advance) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const rgb = p.useSecondary ? secondaryRgb : primaryRgb;
        ctx.fillStyle = `rgba(${rgb}, ${(p.alpha * intensity).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Subtle connecting cyber-thread between nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 11500) {
            const lineAlpha = (1 - distSq / 11500) * 0.09 * intensity;
            ctx.strokeStyle = `rgba(${primaryRgb}, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
    };

    if (prefersReducedMotion) {
      drawFrame(false);
    } else {
      const tick = () => {
        drawFrame(true);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
