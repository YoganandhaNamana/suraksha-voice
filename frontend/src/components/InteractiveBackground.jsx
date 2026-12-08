import { useEffect, useRef } from "react";

// A calm "network" of dots and lines behind the page that leans toward your finger or mouse.
// Light on purpose: few dots on small or slow phones, paused when the tab is hidden, still when motion is reduced.
function rgb(hex, fallback) {
  const match = /^#?([0-9a-f]{6})$/i.exec((hex || "").trim());
  const value = match ? parseInt(match[1], 16) : fallback;
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export default function InteractiveBackground() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const slow = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
    let width = 0, height = 0, dpr = 1, nodes = [], frame = 0, raf = 0, colors = null;
    const pointer = { x: -999, y: -999 };

    const readColors = () => {
      const style = getComputedStyle(document.documentElement);
      colors = { a: rgb(style.getPropertyValue("--g1"), 0x22d3ee), b: rgb(style.getPropertyValue("--g2"), 0x34d399), light: document.documentElement.dataset.theme === "light" };
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, slow ? 1 : 1.5);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(16, Math.min(slow || width < 700 ? 26 : 56, Math.round((width * height) / 26000)));
      nodes = Array.from({ length: count }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, r: 1.2 + Math.random() * 1.6 }));
    };
    const draw = () => {
      frame += 1;
      if (frame % 90 === 1 || !colors) readColors();
      ctx.clearRect(0, 0, width, height);
      const { a, b, light } = colors;
      const alpha = light ? 0.55 : 0.8;
      for (const node of nodes) {
        node.x += node.vx; node.y += node.vy;
        if (node.x < -20) node.x = width + 20; else if (node.x > width + 20) node.x = -20;
        if (node.y < -20) node.y = height + 20; else if (node.y > height + 20) node.y = -20;
        const dx = pointer.x - node.x, dy = pointer.y - node.y, d2 = dx * dx + dy * dy;
        if (d2 < 22000) { node.x += dx * 0.002; node.y += dy * 0.002; }
      }
      for (let i = 0; i < nodes.length; i += 1) {
        const p = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const q = nodes[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
          if (d2 < 14400) { ctx.strokeStyle = `rgba(${a[0]},${a[1]},${a[2]},${(1 - d2 / 14400) * 0.22 * alpha})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < 30000) { ctx.strokeStyle = `rgba(${b[0]},${b[1]},${b[2]},${(1 - d2 / 30000) * 0.5 * alpha})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke(); }
        ctx.fillStyle = `rgba(${b[0]},${b[1]},${b[2]},${0.55 * alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (slow && frame % 2) { frame += 1; return; } // about 30 frames a second on slower phones
      draw();
    };
    const onMove = (event) => { const point = event.touches ? event.touches[0] : event; pointer.x = point.clientX; pointer.y = point.clientY; };
    const onLeave = () => { pointer.x = pointer.y = -999; };
    const onVisibility = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) loop(); };

    resize();
    readColors();
    if (reduce) draw(); else loop();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="bg-canvas" aria-hidden="true" />;
}
