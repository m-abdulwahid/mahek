"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { feed, type Shot } from "@/content/gallery";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { Copy } from "./copy";
import { ShotView } from "./shot";
import { Viewer } from "./viewer";

const filters = ["everything", "spot", "build", "lead", "tell", "life"] as const;
type Filter = (typeof filters)[number];

const tiles = feed.map((shot) => ({ shot, project: projects.find((p) => p.slug === shot.project) }));
const life = tiles.filter((t) => !t.project).map((t) => t.shot);

/** The planet laid flat. Its first tiles sit exactly where the unrolled ones land. */
export function WorkGrid() {
  const [filter, setFilter] = useState<Filter>("everything");
  const [open, setOpen] = useState<string | null>(null);
  const [photo, setPhoto] = useState<number | null>(null);
  const [cols, setCols] = useState(3);
  const grid = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const el = grid.current!;
    const ro = new ResizeObserver(() => setCols(getComputedStyle(el).gridTemplateColumns.split(" ").length));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      setFilter("everything");
      setOpen((e as CustomEvent<string>).detail);
    };
    window.addEventListener("open-project", onOpen);
    return () => window.removeEventListener("open-project", onOpen);
  }, []);

  const shown = tiles.filter((t) => filter === "everything" || t.shot.kind === filter);
  const at = shown.findIndex((t) => t.project?.slug === open);
  // The breakdown goes after the last tile of the open tile's row, so no neighbour moves.
  const after = at < 0 ? -1 : Math.min(Math.floor(at / cols) * cols + cols, shown.length) - 1;
  const project = at < 0 ? undefined : shown[at].project;

  const close = () => {
    document.getElementById(`tile-${open}`)?.focus({ preventScroll: true });
    setOpen(null);
  };

  return (
    <>
      <div role="group" data-intro aria-label="Filter" className="mb-5 -ml-1 flex flex-wrap gap-1">
        {filters.map((f) => (
          <button
            key={f}
            aria-pressed={f === filter}
            onClick={() => {
              setFilter(f);
              setOpen(null);
            }}
            className="press flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-medium text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-bg"
          >
            {f !== "everything" && <span className="size-2.5 rounded-full" style={{ background: `var(--${f})` }} />}
            {f}
          </button>
        ))}
      </div>
      <ul ref={grid} data-feed className="grid grid-cols-2 gap-1.5 md:grid-cols-3 md:gap-2.5">
        {shown.flatMap((t, i) => {
          const p = t.project;
          const tile = (
            <li key={t.shot.id}>
              {p ? (
                <button
                  id={`tile-${p.slug}`}
                  aria-expanded={p.slug === open}
                  onClick={() => (p.slug === open ? close() : setOpen(p.slug))}
                  className="group relative block aspect-[4/5] w-full overflow-hidden rounded-xl text-left text-white aria-expanded:outline-3 aria-expanded:-outline-offset-3 aria-expanded:outline-gold md:rounded-2xl"
                >
                  <Zoom shot={t.shot} />
                  <span data-words className="absolute inset-0 bg-linear-to-t from-[#130c11]/95 from-8% via-[#130c11]/45 via-45% to-transparent to-75%" />
                  {p.badge && (
                    <span data-words className="absolute top-3 left-3 rounded-full bg-[#ebb355] px-3 py-1 text-[13px] font-bold text-[#1f1219]">
                      {p.badge}
                    </span>
                  )}
                  <span data-words className="absolute inset-x-0 bottom-0 p-3.5 md:p-6">
                    <span className="mb-2 block h-1 w-8 rounded-full" style={{ background: `var(--${p.verb}-bright)` }} />
                    <span className="block font-display text-[21px] leading-[1.08] text-balance md:text-[32px]">
                      {p.title}
                    </span>
                    <span className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/85 md:text-base">
                      {p.outcome}
                    </span>
                  </span>
                </button>
              ) : (
                <button
                  onClick={() => setPhoto(life.indexOf(t.shot))}
                  aria-label={`Open photo: ${t.shot.caption}`}
                  className="group relative block aspect-[4/5] w-full overflow-hidden rounded-xl md:rounded-2xl"
                >
                  <Zoom shot={t.shot} />
                  <span data-words className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#130c11]/80 to-transparent p-3.5 pt-12 text-left text-[13px] font-medium text-white md:p-6 md:text-base">
                    {t.shot.caption}
                  </span>
                </button>
              )}
            </li>
          );
          return i === after && project
            ? [
                tile,
                <li key="breakdown" className="col-span-full">
                  <Breakdown key={project.slug} project={project} close={close} />
                </li>,
              ]
            : [tile];
        })}
      </ul>
      {photo !== null && <Viewer label="life" shots={life} start={photo} onClose={() => setPhoto(null)} />}
    </>
  );
}

function Zoom({ shot }: { shot: Shot }) {
  return (
    <span className="absolute inset-0 transition-transform duration-500 ease-(--ease-out) motion-safe:group-hover:scale-[1.04]">
      <ShotView shot={shot} sizes="(max-width: 767px) 50vw, 350px" />
    </span>
  );
}

function Breakdown({ project: p, close }: { project: Project; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current!.focus({ preventScroll: true });
    ref.current!.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
  }, []);
  const facts = [
    ["Role", p.role],
    ["Team", p.team],
    ["When", p.dates],
    ["Where", p.context],
  ];
  return (
    <div
      ref={ref}
      role="region"
      aria-label={`${p.title} breakdown`}
      tabIndex={-1}
      style={{ borderColor: `var(--${p.verb})` }}
      onKeyDown={(e) => e.key === "Escape" && close()}
      className="my-1 rounded-2xl border-t-4 bg-surface p-5 transition-[opacity,translate] duration-250 ease-(--ease-out) outline-none md:p-10 starting:opacity-0 motion-safe:starting:-translate-y-2"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-display text-3xl leading-tight md:text-5xl">{p.title}</h3>
        <button onClick={close} className="press rounded-full bg-raised px-5 py-2 text-[15px] font-semibold">
          Close
        </button>
      </div>
      <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="font-semibold">
              <Copy>{v}</Copy>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-2">
        {p.breakdown.map((b) => (
          <div key={b.heading}>
            <h4 className="font-bold">{b.heading}</h4>
            <p className="mt-1 leading-relaxed text-pretty text-muted">
              <Copy>{b.body}</Copy>
            </p>
          </div>
        ))}
      </div>
      <ul className="mt-8 flex flex-wrap gap-2 text-sm">
        {p.tags.map((t) => (
          <li key={t} className="rounded-full border border-line px-3 py-1">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
