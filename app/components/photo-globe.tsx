"use client";
import { useEffect, useRef, useState } from "react";
import type { Shot } from "@/content/gallery";
import css from "./globe.module.css";
import { ShotView } from "./shot";
import { Viewer } from "./viewer";

const MIN = 0.65;
const MAX = 2.2;
const EDGE = 1.35; // radians from the centre where photos disappear over the horizon

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);
const wrap = (n: number, size: number) => ((((n + size / 2) % size) + size) % size) - size / 2;

type Grid = { cols: number; rows: number; tile: number; pitch: number; radius: number };

/** How many tiles it takes to cover the globe at its furthest zoom. */
function plan(width: number, height: number): Grid {
  const tile = width < 768 ? 124 : clamp(width * 0.135, 150, 210);
  const pitch = tile + (width < 768 ? 10 : 14);
  const radius = clamp(Math.max(width * 0.62, height * 0.56), 260, 1150);
  const reach = Math.asin(Math.min(1, (height / 2 + tile) / radius)) + 0.2;
  const across = Math.ceil((2 * EDGE * radius) / (pitch * MIN)) + 1;
  return {
    cols: across + (across % 2), // even, so the brick pattern meets itself when it wraps
    rows: Math.ceil((2 * Math.min(EDGE, reach) * radius) / (pitch * MIN)) + 1,
    tile,
    pitch,
    radius,
  };
}

/**
 * An endless wall of photos wrapped over a sphere. Drag to pan, pinch or use the
 * buttons to zoom, tap to open. Positions are written straight to the tiles each
 * frame, so React only renders when the grid itself changes size.
 */
export function PhotoGlobe({ shots }: { shots: Shot[] }) {
  const frame = useRef<HTMLDivElement>(null);
  const api = useRef<{ zoomBy: (f: number) => void } | null>(null);
  const [grid, setGrid] = useState<Grid | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const el = frame.current!;
    const ro = new ResizeObserver(() => {
      const next = plan(el.clientWidth, el.clientHeight);
      setGrid((g) => (g && g.cols === next.cols && g.rows === next.rows && g.radius === next.radius ? g : next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Camera position survives a resize.
  const cam = useRef({ x: 0, y: 0, zoom: 1, goal: 1, vx: 0, vy: 0, met: false });

  useEffect(() => {
    if (!grid) return;
    const el = frame.current!;
    const c = cam.current;
    const { cols, rows, pitch, radius } = grid;
    const tiles = [...el.querySelectorAll<HTMLElement>("[data-shot]")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointers = new Map<number, { x: number; y: number }>();
    let raf = 0;
    let last = 0;
    let travelled = 0;
    let lastMove = 0;
    let anchor = { x: 0, y: 0 };
    let centre = 0;

    const draw = () => {
      let best = Infinity;
      tiles.forEach((t, n) => {
        const col = n % cols;
        const row = Math.floor(n / cols);
        const x = wrap(col * pitch - c.x, cols * pitch) * c.zoom;
        const y = wrap((row + (col % 2) / 2) * pitch - c.y, rows * pitch) * c.zoom;
        const dist = Math.hypot(x, y);
        const angle = dist / radius;
        if (angle > EDGE) {
          t.style.visibility = "hidden";
          return;
        }
        if (dist < best) {
          best = dist;
          centre = Number(t.dataset.shot);
        }
        // Photos draw closer together toward the horizon; shrink to keep the gaps even.
        const squeeze = angle < 0.01 ? 1 : Math.sin(angle) / angle;
        const fade = clamp((angle - 0.5) / (EDGE - 0.5), 0, 1);
        t.style.visibility = "visible";
        t.style.opacity = String(1 - fade * fade * (3 - 2 * fade));
        t.style.transform = `translate(-50%, -50%) rotate3d(${dist ? -y / dist : 0}, ${dist ? x / dist : 1}, 0, ${angle}rad) translateZ(${radius}px) scale(${c.zoom * squeeze})`;
        t.toggleAttribute("data-near", dist < pitch * c.zoom * 0.95 && c.zoom > 0.85);
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 40);
      last = now;
      if (!pointers.size) {
        c.x -= c.vx * dt;
        c.y -= c.vy * dt;
        const drag = Math.exp(-dt / 325);
        c.vx *= drag;
        c.vy *= drag;
      }
      const before = c.zoom;
      c.zoom += (c.goal - c.zoom) * (calm ? 1 : 1 - Math.exp(-dt / 110));
      if (Math.abs(c.goal - c.zoom) < 0.001) c.zoom = c.goal;
      // Keep whatever is under the fingers or cursor in place while zooming.
      c.x += anchor.x / before - anchor.x / c.zoom;
      c.y += anchor.y / before - anchor.y / c.zoom;
      draw();
      if (pointers.size || Math.hypot(c.vx, c.vy) > 0.01 || c.zoom !== c.goal) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        c.vx = c.vy = 0;
        el.classList.remove(css.moving);
      }
    };
    const wake = () => {
      if (raf) return;
      el.classList.add(css.moving);
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const toCentre = (x: number, y: number) => {
      const b = el.getBoundingClientRect();
      return { x: x - b.left - b.width / 2, y: y - b.top - b.height / 2 };
    };
    const zoomTo = (z: number, at = { x: 0, y: 0 }) => {
      anchor = at;
      c.goal = clamp(z, MIN, MAX);
      wake();
    };
    api.current = { zoomBy: (f) => zoomTo(c.goal * f) };

    const down = (e: PointerEvent) => {
      if (e.button) return;
      if (!pointers.size) travelled = 0;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      c.vx = c.vy = 0; // catch it mid-glide
      c.met = true;
      wake();
    };
    const move = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (pointers.size === 2) {
        const other = [...pointers].find(([id]) => id !== e.pointerId)![1];
        const was = Math.hypot(p.x - other.x, p.y - other.y);
        const is = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        const next = clamp((c.zoom * is) / Math.max(was, 1), MIN, MAX);
        const mid = toCentre((e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
        c.x += mid.x / c.zoom - mid.x / next - dx / 2 / next;
        c.y += mid.y / c.zoom - mid.y / next - dy / 2 / next;
        c.zoom = c.goal = next;
        travelled += 10;
      } else {
        const now = performance.now();
        const dt = Math.max(now - lastMove, 8);
        travelled += Math.hypot(dx, dy);
        c.x -= dx / c.zoom;
        c.y -= dy / c.zoom;
        c.vx = dx / c.zoom / dt;
        c.vy = dy / c.zoom / dt;
        lastMove = now;
        // Capture only once it is a drag, so a plain click still reaches its photo.
        if (travelled > 4 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
      }
      p.x = e.clientX;
      p.y = e.clientY;
    };
    const up = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return;
      const flung = !calm && e.type === "pointerup" && performance.now() - lastMove < 50 && !pointers.size;
      if (!flung) c.vx = c.vy = 0;
      wake();
    };
    const click = (e: MouseEvent) => {
      if (travelled > 4) return;
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-shot]");
      if (t) setOpen(Number(t.dataset.shot));
    };
    const wheel = (e: WheelEvent) => {
      // Trackpad pinches arrive as ctrl+wheel. Plain scrolling is left to the page.
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomTo(c.goal * Math.exp(-e.deltaY * 0.01), toCentre(e.clientX, e.clientY));
      } else if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        c.x += e.deltaX / c.zoom;
        wake();
      }
    };
    const key = (e: KeyboardEvent) => {
      const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (by) {
        c.x += by[0] * pitch * 0.5;
        c.y += by[1] * pitch * 0.5;
        wake();
      } else if (e.key === "+" || e.key === "=") zoomTo(c.goal * 1.3);
      else if (e.key === "-") zoomTo(c.goal / 1.3);
      else if (e.key === "Enter") setOpen(centre);
      else return;
      e.preventDefault();
    };

    // The one entrance: it starts close up and pulls back to show the whole globe.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!c.met && !calm) {
          c.met = true;
          c.zoom = MAX;
          zoomTo(1);
        }
      },
      { threshold: 0.35 },
    );
    seen.observe(el);

    draw();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("click", click);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("keydown", key);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("click", click);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("keydown", key);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [grid]);

  return (
    <div>
      <div
        ref={frame}
        className={css.frame}
        role="group"
        tabIndex={0}
        aria-label="Photo globe. Arrow keys move, plus and minus zoom, Enter opens the photo in the middle."
      >
        {grid && (
          <div className={css.world} style={{ transform: `translateZ(${-grid.radius}px)` }} aria-hidden="true">
            {Array.from({ length: grid.cols * grid.rows }, (_, n) => {
              const col = n % grid.cols;
              const row = Math.floor(n / grid.cols);
              const s = (col * 5 + row * 7) % shots.length; // keeps repeats apart
              return (
                <div key={n} data-shot={s} className={css.tile} style={{ width: grid.tile, height: grid.tile }}>
                  <ShotView shot={shots[s]} sizes="(max-width: 767px) 200px, 300px" />
                  <span className={css.caption}>{shots[s].caption}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div className="mx-auto flex w-fit gap-1 rounded-full bg-[#2c1f28] p-1 text-[#f7eee2]">
        {[
          ["Zoom out", "−", 1 / 1.4],
          ["Zoom in", "+", 1.4],
        ].map(([label, sign, by]) => (
          <button
            key={label}
            aria-label={label as string}
            onClick={() => api.current?.zoomBy(by as number)}
            className="press grid size-11 place-items-center rounded-full text-2xl leading-none hover:bg-white/10"
          >
            {sign}
          </button>
        ))}
      </div>
      {open !== null && <Viewer label="photos" shots={shots} start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
