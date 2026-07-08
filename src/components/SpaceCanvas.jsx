import { useEffect, useRef } from "react";

export default function SpaceCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const cvs = ref.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    let raf;

    const resize = () => {
      cvs.width = window.innerWidth;
      cvs.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Stars array
    const stars = Array.from({ length: 100 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random(),
      speed: Math.random() * 0.015 + 0.005,
      dir: Math.random() > 0.5 ? 1 : -1,
    }));

    // Orbiting details
    let angle = 0;

    const tick = () => {
      const W = cvs.width, H = cvs.height;
      ctx.clearRect(0, 0, W, H);

      // 1. Draw twinkling stars
      stars.forEach((s) => {
        s.alpha += s.speed * s.dir;
        if (s.alpha >= 1) {
          s.alpha = 1;
          s.dir = -1;
        } else if (s.alpha <= 0.1) {
          s.alpha = 0.1;
          s.dir = 1;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
        ctx.fill();
      });

      // 2. Draw Solar System orbits (center near top-right)
      const cx = W * 0.82;
      const cy = H * 0.28;

      const orbits = [160, 280, 420];
      ctx.lineWidth = 0.8;
      orbits.forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
        ctx.stroke();
      });

      // 3. Draw central Sun / glowing white star
      const sunGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 32);
      sunGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      sunGrad.addColorStop(0.3, "rgba(255, 255, 255, 0.4)");
      sunGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fillStyle = sunGrad;
      ctx.fill();

      // 4. Planet 1: Ringed Saturn-like Gas Giant
      const p1Angle = angle * 0.4;
      const p1x = cx + Math.cos(p1Angle) * 160;
      const p1y = cy + Math.sin(p1Angle) * 160;

      ctx.save();
      ctx.translate(p1x, p1y);
      ctx.rotate(Math.PI / 6);
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 8, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(200, 200, 200, 0.25)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      const p1Grad = ctx.createRadialGradient(p1x - 3, p1y - 3, 2, p1x, p1y, 16);
      p1Grad.addColorStop(0, "#ffffff");
      p1Grad.addColorStop(0.5, "#9ca3af");
      p1Grad.addColorStop(1, "#111827");
      ctx.beginPath();
      ctx.arc(p1x, p1y, 16, 0, Math.PI * 2);
      ctx.fillStyle = p1Grad;
      ctx.fill();

      // 5. Planet 2: Solana Cyber Gradient Planet
      const p2Angle = angle * 0.2 + Math.PI;
      const p2x = cx + Math.cos(p2Angle) * 280;
      const p2y = cy + Math.sin(p2Angle) * 280;

      const p2Grad = ctx.createRadialGradient(p2x - 4, p2y - 4, 2, p2x, p2y, 22);
      p2Grad.addColorStop(0, "#14F195");
      p2Grad.addColorStop(0.5, "#9945FF");
      p2Grad.addColorStop(1, "#090514");
      ctx.beginPath();
      ctx.arc(p2x, p2y, 22, 0, Math.PI * 2);
      ctx.fillStyle = p2Grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p2x, p2y, 24, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(20, 241, 149, 0.15)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 6. Planet 3: Faint gray rocky planet near bottom left
      const p3x = W * 0.12;
      const p3y = H * 0.72;
      const p3Grad = ctx.createRadialGradient(p3x - 3, p3y - 3, 2, p3x, p3y, 12);
      p3Grad.addColorStop(0, "#e5e7eb");
      p3Grad.addColorStop(0.6, "#4b5563");
      p3Grad.addColorStop(1, "#111827");
      ctx.beginPath();
      ctx.arc(p3x, p3y, 12, 0, Math.PI * 2);
      ctx.fillStyle = p3Grad;
      ctx.fill();

      angle += 0.0012;
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        opacity: 0.8,
        zIndex: 0,
      }}
    />
  );
}
