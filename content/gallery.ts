import { photos } from "./photos";
import { projects } from "./projects";
import type { Photo } from "./types";
import type { Kind } from "./verbs";

/** A photo slot: a real approved photo, or a placeholder until one exists. */
export type Shot = {
  id: string;
  kind: Kind;
  seed: number;
  caption: string;
  alt: string;
  photo?: Photo;
  /** Set when this is a project's cover. */
  project?: string;
};

function slots(category: string, kind: Kind, count: number): Shot[] {
  const real = photos.filter((p) => p.category === category);
  return Array.from({ length: Math.max(count, real.length) }, (_, i) => {
    const photo = real[i];
    return {
      id: photo?.id ?? `${category}-${i}`,
      kind,
      seed: i,
      caption: photo?.caption ?? "caption goes here", // TODO: Mahek's photos and captions
      alt: photo?.alt ?? "Placeholder for a photo",
      photo,
    };
  });
}

export const covers: Shot[] = projects.map((p, i) => ({
  ...slots(p.slug, p.verb, 1)[0],
  seed: i + 1,
  caption: p.title,
  project: p.slug,
}));

/** What each part of the planet is made of. A verb's projects sit at the heart of its continent. */
export const world: Record<Kind, Shot[]> = {
  spot: land("spot"),
  build: land("build"),
  lead: land("lead"),
  tell: land("tell"),
  life: slots("life", "life", 12),
};

function land(kind: Kind) {
  return [...covers.filter((c) => c.kind === kind), ...slots(kind, kind, 11)];
}

/** The same world laid flat: projects with life in between. p = project, l = life. */
export const feed: Shot[] = (() => {
  const work = [...covers];
  const life = [...world.life];
  return [..."pplplpplplpl"].map((k) => (k === "p" ? work : life).shift()!);
})();
