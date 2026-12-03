/** CyberPlay — constelações ciano neon, pontos únicos nas junções e linhas definidas. */
export function mountCyberParticles(site: HTMLElement): () => void {
  site.querySelector(':scope > .cyber-particles')?.remove();
  const canvas = document.createElement('canvas');
  canvas.className = 'cyber-particles';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.pointerEvents = 'none';
  site.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => canvas.remove();

  type Particle = { x: number; y: number; vx: number; vy: number; r: number; phase: number };
  const particles: Particle[] = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  const mouse = { x: -10000, y: -10000 };
  let width = 1, height = 1, frame = 0, previous = 0, disposed = false;
  const onPointerMove = (e: PointerEvent) => {
    const rect = site.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  };
  const onPointerLeave = () => { mouse.x = -10000; mouse.y = -10000; };
  site.addEventListener('pointermove', onPointerMove, { passive: true });
  site.addEventListener('pointerleave', onPointerLeave);

  function resize() {
    const w = Math.max(1, Math.round(site.getBoundingClientRect().width));
    const h = Math.max(1, Math.round(site.scrollHeight));
    if (w === width && h === height && particles.length) return;
    width = w; height = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles.length = 0;
    // Cerca de 30 pontos em desktop 1640×900; menos em telas pequenas.
    const count = Math.max(12, Math.min(34, Math.round(w * h / 49000)));
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const speed = rand(0.24, 0.48); // pixels por frame a 60 fps
      particles.push({
        x: rand(0, w), y: rand(0, h),
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        r: rand(1.6, 2.1), phase: rand(0, Math.PI * 2),
      });
    }
  }

  function draw(now: number) {
    if (disposed) return;
    const dt = previous ? Math.min((now - previous) / 16.667, 2) : 1;
    previous = now;
    ctx!.clearRect(0, 0, width, height);
    if (!reduced.matches) {
      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < p.r || p.x > width - p.r) p.vx *= -1;
        if (p.y < p.r || p.y > height - p.r) p.vy *= -1;
        p.x = Math.max(p.r, Math.min(width - p.r, p.x));
        p.y = Math.max(p.r, Math.min(height - p.r, p.y));
        // Reação suave ao mouse, sem os saltos bruscos do exemplo.
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 115) {
          const push = (1 - d / 115) * 0.7 * dt;
          p.x += dx / d * push;
          p.y += dy / d * push;
        }
      }
    }

    const reach = width < 650 ? 155 : 245;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance >= reach) continue;
        const alpha = (1 - distance / reach) * 0.58;
        ctx!.beginPath();
        ctx!.strokeStyle = `rgba(30,224,255,${alpha})`;
        ctx!.lineWidth = 0.65;
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
      }
    }

    for (const p of particles) {
      const color = '35,228,255';
      const pulse = 0.84 + 0.16 * Math.sin(now * 0.0014 + p.phase);
      ctx!.beginPath();
      ctx!.fillStyle = `rgba(${color},${1.0 * pulse})`;
      ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx!.fill();
    }
    frame = requestAnimationFrame(draw);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(site);
  resize();
  frame = requestAnimationFrame(draw);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    site.removeEventListener('pointermove', onPointerMove);
    site.removeEventListener('pointerleave', onPointerLeave);
    canvas.remove();
  };
}
