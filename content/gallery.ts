import { photos } from "./photos";
import type { Photo } from "./types";

/** A photo slot: a real approved photo, or a placeholder until one exists. */
export type Shot = { id: string; seed: number; caption: string; alt: string; photo?: Photo };

/**
 * Slots for one part of the site. Real photos (matched by the category in captions.md)
 * fill first; placeholders make up the rest and disappear as photos arrive.
 */
export function shots(category: string, count: number, seed = 0): Shot[] {
  const real = photos.filter((p) => p.category === category);
  return Array.from({ length: Math.max(count, real.length) }, (_, i) => {
    const photo = real[i];
    return photo
      ? { id: photo.id, seed: seed + i, caption: photo.caption, alt: photo.alt, photo }
      : {
          id: `${category}-${i}`,
          seed: seed + i,
          caption: "caption goes here", // TODO: Mahek's photos and captions
          alt: "Placeholder for a photo",
        };
  });
}
