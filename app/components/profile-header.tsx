import Image from "next/image";
import { profile } from "@/content/profile";
import { Actions } from "./actions";

export function ProfileHeader() {
  const { avatar } = profile;
  const [first, last] = profile.name.split(" ");
  return (
    <header className="relative">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-24 -z-10 h-[620px]"
        style={{ background: "radial-gradient(50% 60% at 28% 34%, var(--glow), transparent)" }}
      />
      <div className="wrap grid gap-x-16 gap-y-7 pt-10 pb-12 md:grid-cols-[auto_1fr] md:pt-20">
        <div className="relative size-36 rounded-full p-1.5 ring-3 ring-gold md:size-60">
          <div className="relative size-full overflow-hidden rounded-full bg-raised">
            {/* Crops the full-body avatar to head and shoulders. */}
            <Image
              src={avatar.src}
              alt={avatar.alt}
              width={420}
              height={420}
              loading="eager"
              className="absolute top-[-7%] left-[-36.6%] w-[172%] max-w-none"
            />
          </div>
        </div>
        <div>
          <h1 className="font-display text-[clamp(42px,6.4vw,76px)] leading-[0.98] tracking-[-0.02em]">
            {first} <span className="whitespace-nowrap">{last}</span>
          </h1>
          <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-1 text-lg text-muted">
            {profile.stats.map((s) => (
              <li key={s.label}>
                <strong className="font-bold text-ink">{s.value}</strong> {s.label}
              </li>
            ))}
          </ul>
          <p className="mt-6 font-semibold">{profile.kicker.join(" · ")}</p>
          <p className="mt-1 max-w-[62ch] text-lg leading-relaxed text-pretty">{profile.hero}</p>
          <ul className="mt-4 mb-7 flex flex-wrap gap-x-5 gap-y-1 text-muted">
            {profile.meta.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <Actions />
        </div>
      </div>
    </header>
  );
}
