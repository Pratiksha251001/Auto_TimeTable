import React, { useEffect, useRef } from 'react';
import { ThemeMode } from './Header';

interface NetworkBackgroundProps {
  theme: ThemeMode;
}

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  accent: 'cerulean' | 'rose';
  isAnchor: boolean;
}

export const NetworkBackground: React.FC<NetworkBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationId = 0;

    const palette =
      theme === 'dark'
        ? {
            cerulean: '56, 182, 255',
            rose: '255, 31, 142',
            lineMaxAlpha: 0.24,
            facetMaxAlpha: 0.032,
            nodeAlpha: 0.72,
            anchorGlowAlpha: 0.42
          }
        : {
            cerulean: '0, 119, 182',
            rose: '216, 17, 109',
            lineMaxAlpha: 0.19,
            facetMaxAlpha: 0.028,
            nodeAlpha: 0.55,
            anchorGlowAlpha: 0.28
          };

    const createNodes = (w: number, h: number): MeshNode[] => {
      const area = w * h;
      const count = Math.max(28, Math.min(72, Math.round(area / 23000)));
      const nodes: MeshNode[] = [];

      for (let i = 0; i < count; i++) {
        const isAnchor = i % 5 === 0;
        const accent: 'cerulean' | 'rose' = i % 4 === 0 ? 'rose' : 'cerulean';
        const angle = (i * 137.5 * Math.PI) / 180;
        const speed = isAnchor ? 0.14 : 0.22;

        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: isAnchor ? 2.6 : 1.35 + (i % 3) * 0.35,
          accent,
          isAnchor
        });
      }
      return nodes;
    };

    let nodes = createNodes(width, height);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes(width, height);
    };

    resize();

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const maxDist = Math.min(220, Math.max(145, width * 0.155));
      const facetDist = maxDist * 0.76;

      // Update node positions with soft wraparound edges
      if (!prefersReducedMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < -30) n.x = width + 30;
          if (n.x > width + 30) n.x = -30;
          if (n.y < -30) n.y = height + 30;
          if (n.y > height + 30) n.y = -30;
        }
      }

      // Build neighbor adjacency for lines and translucent triangular facets
      const neighbors: number[][] = Array.from({ length: nodes.length }, () => []);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            if (dist < facetDist) {
              neighbors[i].push(j);
            }

            const ratio = 1 - dist / maxDist;
            const alpha = ratio * palette.lineMaxAlpha;
            const rgb = a.accent === 'rose' && b.accent === 'rose' ? palette.rose : palette.cerulean;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = a.isAnchor || b.isAnchor ? 1.05 : 0.75;
            ctx.stroke();
          }
        }
      }

      // Draw faint triangular mesh planes matching the geometric plexus reference
      for (let i = 0; i < nodes.length; i++) {
        const list = neighbors[i];
        if (list.length < 2) continue;

        for (let aIdx = 0; aIdx < list.length; aIdx++) {
          const j = list[aIdx];
          for (let bIdx = aIdx + 1; bIdx < list.length; bIdx++) {
            const k = list[bIdx];
            const distJK = Math.hypot(nodes[j].x - nodes[k].x, nodes[j].y - nodes[k].y);
            if (distJK < facetDist) {
              const alpha = (1 - distJK / facetDist) * palette.facetMaxAlpha;
              const rgb =
                nodes[i].accent === 'rose' && nodes[j].accent === 'rose'
                  ? palette.rose
                  : palette.cerulean;

              ctx.beginPath();
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[j].y);
              ctx.lineTo(nodes[k].x, nodes[k].y);
              ctx.closePath();
              ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(4)})`;
              ctx.fill();
            }
          }
        }
      }

      // Draw glowing junction nodes
      for (const n of nodes) {
        const rgb = n.accent === 'rose' ? palette.rose : palette.cerulean;

        if (n.isAnchor) {
          const glowRadius = n.radius * 5.2;
          const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowRadius);
          grad.addColorStop(0, `rgba(${rgb}, ${palette.anchorGlowAlpha})`);
          grad.addColorStop(0.45, `rgba(${rgb}, ${(palette.anchorGlowAlpha * 0.35).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.beginPath();
          ctx.arc(n.x, n.y, glowRadius, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${n.isAnchor ? Math.min(1, palette.nodeAlpha + 0.2) : palette.nodeAlpha})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    const handleResize = () => {
      resize();
      if (prefersReducedMotion) {
        drawFrame();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
