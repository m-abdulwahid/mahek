import type { Verb } from "./verbs";

/** Anything not known yet is written as "[TODO: what is missing]" so it stays visible. */
export type Project = {
  slug: string;
  title: string;
  /** The part of her sentence this belongs to. */
  verb: Verb;
  context: string;
  /** One line for the tile. */
  outcome: string;
  role: string;
  team: string;
  dates: string;
  tags: string[];
  breakdown: { heading: string; body: string }[];
  links: { label: string; href: string }[];
  /** Short label shown on the tile. */
  badge?: string;
  /** True once a full case study is written and approved. */
  caseStudy: boolean;
};

export type Photo = {
  id: string;
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
  alt: string;
  caption: string;
  /** spot, build, lead, tell, life, or a project slug (its cover). */
  category: string;
  /** object-position, set toward faces. */
  focus: string;
  date?: string;
};
