import Image from "next/image";
import type { Shot } from "@/content/gallery";

// Sky, horizon, ground, light: each reads like a photo that hasn't come into focus yet.
const scenes = [
  ["#33244a", "#c0607a", "#23131f", "#ffc37a"],
  ["#7fa6bd", "#dfd3bd", "#48604a", "#fff3d6"],
  ["#4c1f42", "#8f3f74", "#1b0c17", "#eab0d8"],
  ["#d9a05b", "#a4532f", "#37170f", "#ffe3a3"],
  ["#1d3148", "#56809a", "#101a26", "#bfe0e8"],
  ["#e3c9b5", "#b97f72", "#5b3035", "#fff0df"],
  ["#5b6b45", "#a6a866", "#22291a", "#eef0b8"],
  ["#241634", "#6a4390", "#0f0917", "#d9b3ff"],
  ["#c97a80", "#7d3a58", "#2c1220", "#ffd2bd"],
  ["#9cb4b0", "#5e7f80", "#25383b", "#f1f6e6"],
  ["#eab355", "#c56a3c", "#4a1d2a", "#fff0b8"],
];

/** Fills its parent, which sets the size. */
export function ShotView({ shot, sizes, eager }: { shot: Shot; sizes: string; eager?: boolean }) {
  if (shot.photo) {
    const p = shot.photo;
    return (
      <Image
        src={p.src}
        alt={p.alt}
        fill
        sizes={sizes}
        placeholder="blur"
        blurDataURL={p.blurDataURL}
        loading={eager ? "eager" : "lazy"}
        draggable={false}
        style={{ objectFit: "cover", objectPosition: p.focus }}
      />
    );
  }
  const n = shot.seed;
  const [sky, horizon, ground, light] = scenes[(n * 7) % scenes.length];
  const x = 18 + ((n * 37) % 64);
  const y = 14 + ((n * 23) % 34);
  const line = 48 + ((n * 13) % 22);
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background: [
          `radial-gradient(circle at ${x}% ${y}%, ${light}, ${light}aa 9%, ${light}4d 24%, ${light}14 42%, transparent 60%)`,
          `radial-gradient(60% 46% at ${100 - x}% ${line + 26}%, ${ground}, ${ground}b3 38%, transparent)`,
          `linear-gradient(${170 + ((n * 11) % 20)}deg, ${sky} 6%, ${horizon} ${line}%, ${ground} ${line + 34}%)`,
        ].join(","),
      }}
    />
  );
}
