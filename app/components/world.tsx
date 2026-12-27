"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { feed, world, type Shot } from "@/content/gallery";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { verbs, type Kind } from "@/content/verbs";
import { Actions } from "./actions";
import { ShotView } from "./shot";
import { Viewer } from "./viewer";
import { COLS, patch, ROWS, startWorld } from "./world-engine";
import css from "./world.module.css";

/** Four 7 by 5 continents, with life running between them. */
function terrain(): { kind: Kind; shot: Shot }[] {
  const land = Array.from({ length: 35 }, (_, i) => i).sort((a, b) => {
    const far = (i: number) => Math.hypot((i % 7) - 3, (Math.floor(i / 7) - 2) * 1.2);
    return far(a) - far(b);
  });
  const rank = new Map(land.map((cell, i) => [cell, i]));
  const quarter: Kind[] = ["spot", "build", "tell", "lead"];
  return Array.from({ length: COLS * ROWS }, (_, n) => {
    const col = n % COLS;
    const row = Math.floor(n / COLS);
    const c = col % 8;
    const r = row % 6;
    const river = c === 7 || r === 5;
    const kind: Kind = river ? "life" : quarter[(row > 5 ? 2 : 0) + (col > 7 ? 1 : 0)];
    const from = world[kind];
    // Projects take the middle of their continent; photos spread outwards.
    return { kind, shot: from[(river ? col * 5 + row * 3 : rank.get(r * 7 + c)!) % from.length] };
  });
}

export const openProject = (slug: string) =>
  window.dispatchEvent(new CustomEvent("open-project", { detail: slug }));

export function World() {
  const journey = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const planet = useRef<HTMLDivElement>(null);
  const walker = useRef<HTMLDivElement>(null);
  const heroCopy = useRef<HTMLDivElement>(null);
  const rings = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof startWorld> | null>(null);
  const [cols, setCols] = useState(3);
  const [open, setOpen] = useState<Shot | null>(null);

  const tiles = useMemo(() => {
    const at = patch(cols);
    return terrain().map((t, n) => {
      const c = (n % COLS) - at.left;
      const r = Math.floor(n / COLS) - at.top;
      const spot = r * cols + c;
      // These tiles become the top of the feed, so they carry its photos from the start.
      return c >= 0 && c < cols && r >= 0 && spot < feed.length ? { kind: feed[spot].kind, shot: feed[spot] } : t;
    });
  }, [cols]);

  useEffect(() => {
    const all = [...Object.values(world).flat()];
    engine.current = startWorld({
      journey: journey.current!,
      stage: stage.current!,
      lens: lens.current!,
      planet: planet.current!,
      walker: walker.current!,
      heroCopy: heroCopy.current!,
      panels: [...panels.current!.querySelectorAll<HTMLElement>("section")],
      feed: document.getElementById("work")!,
      rings: [...rings.current!.children] as HTMLElement[],
      onColumns: setCols,
      onOpen: (id) => {
        const shot = all.find((s) => s.id === id)!;
        if (shot.project) openProject(shot.project);
        else setOpen(shot);
      },
    });
    return () => engine.current?.stop();
  }, [cols]);

  return (
    <div ref={journey} id="top" className={css.journey}>
      <div
        ref={stage}
        className={css.stage}
        role="group"
        tabIndex={0}
        aria-label="A planet made of photos. Left and right arrow keys turn it, plus and minus zoom."
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "ArrowLeft") engine.current?.turn(-0.6, 0);
          else if (e.key === "ArrowRight") engine.current?.turn(0.6, 0);
          else if (e.key === "+" || e.key === "=") engine.current?.zoomBy(1.3);
          else if (e.key === "-") engine.current?.zoomBy(1 / 1.3);
        }}
      >
        <div ref={planet} className={css.planet} aria-hidden="true" />
        <div ref={lens} className={css.lens} aria-hidden="true">
          {tiles.map((t, n) => (
            <div key={n} className={css.tile} data-kind={t.kind} data-shot={t.shot.id} style={{ display: "none" }}>
              <ShotView shot={t.shot} sizes="(max-width: 767px) 160px, 340px" />
              <span className={css.caption}>{t.shot.caption}</span>
            </div>
          ))}
        </div>
        <div ref={walker} className={css.walker}>
          <Image src={profile.avatar.src} alt={profile.avatar.alt} width={640} height={640} loading="eager" />
        </div>
        <div className={css.controls}>
          <div ref={rings} className={css.pill}>
            {verbs.map((v, i) => (
              <button
                key={v.id}
                className={css.ring}
                style={{ "--c": `var(--${v.id})` } as React.CSSProperties}
                onClick={() => engine.current?.goTo(i + 1)}
              >
                <span className={css.dial}>
                  <span>
                    <ShotView shot={world[v.id].find((s) => !s.project)!} sizes="38px" />
                  </span>
                </span>
                <b>{v.id}</b>
              </button>
            ))}
          </div>
          <div className={css.pill}>
            <button className={css.zoom} aria-label="Zoom out" onClick={() => engine.current?.zoomBy(1 / 1.35)}>
              −
            </button>
            <button className={css.zoom} aria-label="Zoom in" onClick={() => engine.current?.zoomBy(1.35)}>
              +
            </button>
          </div>
        </div>
      </div>

      <div ref={panels} className={css.panels}>
        <header className={css.panel}>
          <Hero ref={heroCopy} />
        </header>
        {verbs.map((v) => (
          <section key={v.id} className={`${css.panel} wrap flex max-w-[1320px] pt-22 md:items-center md:px-10 md:pt-0`}>
            <div className="pointer-events-auto h-fit md:w-[44%]">
              <h2
                className="font-display text-[clamp(42px,6.3vw,92px)] leading-[0.96] tracking-[-0.02em] text-balance"
                style={{ color: `var(--${v.id})` }}
              >
                {v.phrase}
              </h2>
              <p className="mt-4 max-w-[44ch] leading-relaxed text-pretty md:mt-6 md:text-xl md:leading-relaxed">{v.how}</p>
              <p className="mt-4 flex max-w-[44ch] items-baseline gap-3 text-muted md:mt-7">
                <strong className="shrink-0 font-display text-2xl font-normal text-ink md:text-4xl">{v.proof.figure}</strong>
                <span className="leading-snug">{v.proof.text}</span>
              </p>
              <ul className="mt-5 hidden flex-wrap gap-2 md:mt-8 md:flex">
                {projects
                  .filter((p) => p.verb === v.id)
                  .map((p) => (
                    <li key={p.slug}>
                      <button
                        onClick={() => openProject(p.slug)}
                        className="press rounded-full border border-current px-5 py-2.5 font-semibold"
                        style={{ color: `var(--${v.id})` }}
                      >
                        {p.title}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          </section>
        ))}
        <div className={css.panel} />
      </div>

      {open && (
        <Viewer
          key={open.id}
          label={open.kind}
          shots={world[open.kind].filter((s) => !s.project)}
          start={world[open.kind].filter((s) => !s.project).indexOf(open)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}

function Hero({ ref }: { ref: React.Ref<HTMLDivElement> }) {
  const [first, last] = profile.name.split(" ");
  return (
    <div
      ref={ref}
      className="wrap relative max-w-[1320px] pt-22 md:px-10 md:grid md:grid-cols-[minmax(0,350px)_minmax(0,290px)] md:justify-between md:pt-26"
    >
      <h1 className="font-display text-[clamp(46px,9.4vw,134px)] leading-[0.92] tracking-[-0.03em] md:col-span-2 md:text-center">
        {first} <span className="whitespace-nowrap">{last}</span>
      </h1>
      <p className="pointer-events-auto mt-4 leading-relaxed text-pretty md:mt-8 md:text-lg md:leading-relaxed">
        {profile.hero}
      </p>
      <div className="pointer-events-auto mt-4 md:mt-8">
        <p className="hidden font-semibold md:block">{profile.kicker.join(" · ")}</p>
        <ul className="mb-4 text-muted md:mt-2 md:mb-5">
          {profile.meta.map((m, i) => (
            <li key={m} className={i < 2 ? "hidden md:block" : ""}>
              {m}
            </li>
          ))}
        </ul>
        <Actions />
      </div>
    </div>
  );
}
