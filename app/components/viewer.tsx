"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Shot } from "@/content/gallery";
import { ShotView } from "./shot";
import css from "./viewer.module.css";

type Props = { label: string; shots: Shot[]; start?: number; story?: boolean; onClose: () => void };

/** Full-screen photos. Stories advance on their own; browsing (from the globe or rows) doesn't. */
export function Viewer({ label, shots, start = 0, story = false, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ x: number; y: number; t: number } | null>(null);
  const [i, setI] = useState(start);
  const [held, setHeld] = useState(false);
  const [auto] = useState(() => story && !matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Layout effect: closing before the element is removed lets the browser restore focus.
  useLayoutEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);

  useEffect(() => {
    const onHide = () => setHeld(document.hidden);
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  const step = (by: number) => {
    const next = i + by;
    if (story && next >= shots.length) onClose();
    else setI(story ? Math.max(0, next) : (next + shots.length) % shots.length);
  };

  const release = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setHeld(false);
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const ms = Math.max(performance.now() - d.t, 1);
    if (dy > 140 || (dy > 30 && dy / ms > 0.6 && dy > Math.abs(dx))) return onClose();
    const el = dialog.current!;
    el.style.transition = "transform 250ms var(--ease-out)";
    el.style.transform = "";
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    else if (ms < 250 && Math.hypot(dx, dy) < 10) {
      const box = el.getBoundingClientRect();
      step(e.clientX < box.left + box.width / 3 ? -1 : 1);
    }
  };

  const shot = shots[i];
  return (
    <dialog
      ref={dialog}
      className={css.dialog}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog itself.
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        else if (e.key === "ArrowLeft") step(-1);
        else if (e.key === " " && !(e.target as HTMLElement).closest("button")) {
          e.preventDefault();
          setHeld((h) => !h);
        }
      }}
    >
      <div
        className={css.photo}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, t: performance.now() };
          dialog.current!.style.transition = "none";
          setHeld(true);
        }}
        onPointerMove={(e) => {
          if (drag.current)
            dialog.current!.style.transform = `translateY(${Math.max(0, e.clientY - drag.current.y)}px)`;
        }}
        onPointerUp={release}
        onPointerCancel={() => {
          drag.current = null;
          setHeld(false);
          dialog.current!.style.transform = "";
        }}
      >
        <ShotView key={shot.id} shot={shot} sizes="(max-width: 520px) 100vw, 460px" eager />
      </div>
      <div className={css.top}>
        {story && (
          <div className={css.bars} aria-hidden="true">
            {shots.map((s, n) => (
              <span key={s.id}>
                <i
                  key={n === i ? "on" : "off"}
                  data-state={n < i || (n === i && !auto) ? "done" : n === i ? "playing" : "next"}
                  style={{ animationPlayState: held ? "paused" : "running" }}
                  onAnimationEnd={() => step(1)}
                />
              </span>
            ))}
          </div>
        )}
        <div className="mt-2 flex items-center justify-between">
          <strong className="text-lg">{label}</strong>
          <button onClick={onClose} className="-mr-2 px-3 py-2 font-semibold">
            Close
          </button>
        </div>
      </div>
      <div className={css.bottom}>
        <p aria-live="polite" className="text-xl font-medium text-balance">
          <span className="sr-only">
            Photo {i + 1} of {shots.length}.{" "}
          </span>
          {shot.caption}
        </p>
        <div className="mt-3 -mx-2 flex justify-between font-semibold">
          <button onClick={() => step(-1)} className="px-3 py-2">
            Previous
          </button>
          <button onClick={() => step(1)} className="px-3 py-2">
            Next
          </button>
        </div>
      </div>
    </dialog>
  );
}
