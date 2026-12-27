"use client";
import { useState } from "react";
import type { Shot } from "@/content/gallery";
import { ShotView } from "./shot";
import { Viewer } from "./viewer";

/** A ring split into one arc per photo in the story. */
function ring(n: number) {
  const gap = 10;
  const arc = 360 / n;
  return `conic-gradient(${Array.from(
    { length: n },
    (_, i) =>
      `currentColor ${i * arc + gap / 2}deg ${(i + 1) * arc - gap / 2}deg, transparent 0 ${(i + 1) * arc + gap / 2}deg`,
  ).join(",")})`;
}

export function Highlights({ stories }: { stories: { label: string; shots: Shot[] }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const story = open === null ? null : stories[open];
  return (
    <section aria-label="Highlights" className="wrap">
      <ul className="-mx-5 flex gap-5 overflow-x-auto px-5 pt-1 pb-10 [scrollbar-width:none] md:gap-9">
        {stories.map((s, i) => (
          <li key={s.label}>
            <button
              className="press grid justify-items-center gap-2.5 rounded-xl text-[15px] font-medium"
              onClick={() => {
                setOpen(i);
                setSeen((v) => (v.includes(s.label) ? v : [...v, s.label]));
              }}
            >
              <span className="relative block size-20 md:size-24">
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full ${seen.includes(s.label) ? "text-muted/50" : "text-gold"}`}
                  style={{
                    background: ring(s.shots.length),
                    mask: "radial-gradient(closest-side, transparent calc(100% - 3.5px), #000 calc(100% - 3px))",
                  }}
                />
                <span className="absolute inset-[7px] overflow-hidden rounded-full">
                  <ShotView shot={s.shots[0]} sizes="96px" eager />
                </span>
              </span>
              {s.label}
            </button>
          </li>
        ))}
      </ul>
      {story && <Viewer key={story.label} label={story.label} shots={story.shots} story onClose={() => setOpen(null)} />}
    </section>
  );
}
