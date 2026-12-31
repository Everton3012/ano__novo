"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export interface SkyCanvasHandle {
  burst: (x: number, y: number, count?: number) => void;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
  gold: boolean;
}

interface Particle {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  len: number;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  alpha: number;
  phase: number;
}

const BURST_COLORS = ["#fff5dc", "#f3d598", "#d4af6a", "#efc3b2", "#e395a3"];

const SkyCanvas = forwardRef<SkyCanvasHandle>(function SkyCanvas(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  const launchBurst = (x: number, y: number, count = 42) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const speed = 1.0 + Math.random() * 3.8;
      particlesRef.current.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.55,
        life: 1,
        decay: 0.008 + Math.random() * 0.01,
        size: 1.2 + Math.random() * 2.1,
        color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
      });
    }
  };

  useImperativeHandle(ref, () => ({
    burst: launchBurst,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let motes: DustMote[] = [];
    let shootingStars: ShootingStar[] = [];
    let rafId = 0;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 640;
      const count = isMobile
        ? Math.min(68, Math.floor((width * height) / 7500))
        : Math.min(130, Math.floor((width * height) / 9500));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.55 + Math.random() * 1.55,
        alpha: 0.2 + Math.random() * 0.68,
        phase: Math.random() * Math.PI * 2,
        speed: 0.005 + Math.random() * 0.014,
        gold: Math.random() > 0.58,
      }));

      motes = Array.from({ length: isMobile ? 12 : 24 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 2.8,
        vy: -(0.08 + Math.random() * 0.16),
        drift: 0.2 + Math.random() * 0.35,
        alpha: 0.06 + Math.random() * 0.12,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      // Partículas douradas lentas em suspensão (efeito quente)
      for (const m of motes) {
        m.y += m.vy;
        m.x += Math.sin(frame * 0.008 + m.phase) * m.drift * 0.25;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 214, 160, ${m.alpha})`;
        ctx.fill();
      }

      // Estrelas cintilantes
      for (const s of stars) {
        const twinkle = 0.5 + 0.5 * Math.sin(frame * s.speed + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? `rgba(243, 218, 166, ${s.alpha * twinkle})`
          : `rgba(255, 250, 242, ${s.alpha * twinkle * 0.85})`;
        ctx.fill();
      }

      // Estrela cadente ocasional
      if (frame % 420 === 140) {
        shootingStars.push({
          x: width * (0.15 + Math.random() * 0.6),
          y: height * (0.06 + Math.random() * 0.22),
          vx: 5.2 + Math.random() * 2.5,
          vy: 1.8 + Math.random() * 1.4,
          life: 1,
          len: 58 + Math.random() * 35,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.022;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(
          st.x,
          st.y,
          st.x - st.vx * 8,
          st.y - st.vy * 8
        );
        grad.addColorStop(0, `rgba(255, 246, 224, ${st.life * 0.9})`);
        grad.addColorStop(1, "rgba(255, 246, 224, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * (st.len / 6), st.y - st.vy * (st.len / 6));
        ctx.stroke();
      }

      // Fogos discretos no horizonte da virada
      if (frame % 250 === 100) {
        launchBurst(
          width * (0.14 + Math.random() * 0.72),
          height * (0.12 + Math.random() * 0.3),
          28
        );
      }

      // Partículas com rastro fino dourado
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.028;
        p.vx *= 0.986;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.life);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(0.6, p.size * p.life * 0.75);
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
});

export default SkyCanvas;
