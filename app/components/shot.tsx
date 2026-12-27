import Image from "next/image";
import type { Shot } from "@/content/gallery";
import type { Kind } from "@/content/verbs";

// Placeholder light, one family per part of the sentence: sky, horizon, ground, glow.
const scenes: Record<Kind, [string, string, string, string][]> = {
  spot: [
    ["#d9a05b", "#a4532f", "#2f1610", "#ffe9b0"],
    ["#eabd62", "#b9772f", "#3a1e0f", "#fff3c9"],
    ["#5f4420", "#c98d35", "#1f130a", "#ffd98a"],
    ["#f0d29a", "#cf9446", "#4a2a14", "#fff8dd"],
  ],
  build: [
    ["#8fb9b3", "#4d8a86", "#12292c", "#eafff4"],
    ["#1b3a43", "#3f8c8b", "#0a171b", "#a9f0e0"],
    ["#5f9c8a", "#2f6660", "#0f2321", "#d8ffe9"],
    ["#a9c9bd", "#63a096", "#1d3f3e", "#fbfff2"],
  ],
  lead: [
    ["#4c1f42", "#a04a86", "#1b0c17", "#f3bfe2"],
    ["#c98db8", "#84396f", "#2c1025", "#ffe0f3"],
    ["#6d2c5d", "#c4649f", "#240d1f", "#ffc9e6"],
    ["#e0b2d0", "#a8588f", "#421a38", "#fff0fa"],
  ],
  tell: [
    ["#d97a62", "#a23f3f", "#2f0f16", "#ffd9c4"],
    ["#5a2130", "#d9634f", "#1d0a10", "#ffb596"],
    ["#eea588", "#c25a4a", "#471820", "#fff0e2"],
    ["#b04a48", "#e8866a", "#33101a", "#ffd2b5"],
  ],
  life: [
    ["#2b2a4a", "#6f6ba6", "#12111f", "#d6d2ff"],
    ["#8f93b8", "#5a5c88", "#1e1f35", "#f3f1ff"],
    ["#3d3560", "#8a6f9e", "#171327", "#f0d9f5"],
    ["#6b7fa3", "#454f7d", "#161a30", "#dce9ff"],
  ],
};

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
  const set = scenes[shot.kind];
  const [sky, horizon, ground, glow] = set[(n * 3 + (n >> 2)) % set.length];
  const x = 18 + ((n * 37 + shot.id.length * 11) % 64);
  const y = 12 + ((n * 23) % 36);
  const line = 46 + ((n * 13) % 24);
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background: [
          `radial-gradient(circle at ${x}% ${y}%, ${glow}, ${glow}99 8%, ${glow}40 24%, ${glow}12 42%, transparent 60%)`,
          `radial-gradient(60% 46% at ${100 - x}% ${line + 28}%, ${ground}, ${ground}b3 38%, transparent)`,
          `linear-gradient(${168 + ((n * 11) % 24)}deg, ${sky} 6%, ${horizon} ${line}%, ${ground} ${line + 34}%)`,
        ].join(","),
      }}
    />
  );
}
