"use client";
import { useEffect, useRef, useState } from "react";
import type { Shot } from "@/content/gallery";
import css from "./rows.module.css";
import { ShotView } from "./shot";
import { Viewer } from "./viewer";

const shapes = [1.5, 0.75, 0.75, 1.5, 0.75, 1, 1.5, 0.75];
const TOP_SPEED = 0.85; // px per ms at the very edge

/** Captioned photo rows. A mouse steers each row; touch swipes it. */
export function PhotoRows({ rows }: { rows: Shot[][] }) {
  const [open, setOpen] = useState<number | null>(null);
  const all = rows.flat();
  return (
    <>
      <div className="grid gap-9">
        {rows.map((shots, r) => (
          <Row key={r} shots={shots} index={r} onOpen={(s) => setOpen(all.indexOf(s))} />
        ))}
      </div>
      {open !== null && <Viewer label="photos" shots={all} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Row({ shots, index, onOpen }: { shots: Shot[]; index: number; onOpen: (s: Shot) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = row.current!;
    const tr = track.current!;
    const can = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let at = 0;
    let speed = 0;
    let goal = 0;
    let raf = 0;
    let last = 0;

    const place = () => {
      const loop = tr.scrollWidth / 2;
      at = ((at % loop) + loop) % loop;
      tr.style.transform = `translate3d(${-at}px, 0, 0)`;
    };
    const tick = (now: number) => {
      const dt = Math.min(now - last, 40);
      last = now;
      speed += (goal - speed) * (1 - Math.exp(-dt / 180));
      at += speed * dt;
      place();
      if (goal || Math.abs(speed) > 0.004) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const setup = () => {
      cancelAnimationFrame(raf);
      raf = speed = goal = 0;
      if (can.matches) {
        el.scrollLeft = 0;
        at = 90 + index * 210; // rows start out of step
        place();
      } else tr.style.transform = "";
    };
    const steer = (e: PointerEvent) => {
      if (!can.matches || e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      const side = ((e.clientX - b.left) / b.width) * 2 - 1;
      const push = Math.max(0, Math.abs(side) - 0.18) / 0.82; // calm in the middle, for clicking
      goal = Math.sign(side) * push * push * TOP_SPEED;
      wake();
    };
    const rest = () => {
      goal = 0;
    };
    const focus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (!can.matches || !t.matches(":focus-visible")) return;
      const item = t.closest("li")!;
      el.scrollLeft = 0; // undo the browser's own scroll; the track moves instead
      goal = speed = 0;
      at = item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2;
      place();
    };

    setup();
    can.addEventListener("change", setup);
    el.addEventListener("pointermove", steer);
    el.addEventListener("pointerleave", rest);
    el.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(raf);
      can.removeEventListener("change", setup);
      el.removeEventListener("pointermove", steer);
      el.removeEventListener("pointerleave", rest);
      el.removeEventListener("focusin", focus);
    };
  }, [index]);

  const set = (copy: boolean) => (
    <ul className={`${css.set} ${copy ? css.copy : ""}`} aria-hidden={copy || undefined}>
      {shots.map((s, i) => {
        const ratio = s.photo ? s.photo.width / s.photo.height : shapes[(i + index * 3) % shapes.length];
        return (
          <li key={s.id}>
            <button className="press block text-left" tabIndex={copy ? -1 : undefined} onClick={() => onOpen(s)}>
              <span className={css.photo} style={{ aspectRatio: ratio }}>
                <ShotView shot={s} sizes="(max-width: 767px) 320px, 500px" />
              </span>
              <span className="mt-3 block px-1 text-[15px] text-muted">{s.caption}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div ref={row} className={css.row}>
      <div ref={track} className={css.track}>
        {set(false)}
        {set(true)}
      </div>
    </div>
  );
}
