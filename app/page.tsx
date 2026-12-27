import Image from "next/image";
import { links, profile, steps } from "@/content/profile";
import { projects } from "@/content/projects";
import { hackathons, timeline } from "@/content/timeline";
import { Copy } from "./components/copy";

const h2 = "mt-16 mb-5 text-2xl font-semibold";
const link = "underline decoration-plum underline-offset-4 hover:text-plum";

// Plain structure only. The real layout comes after a design direction is picked.
export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <header>
        <Image
          src={profile.avatar.src}
          alt={profile.avatar.alt}
          width={240}
          height={240}
          loading="eager"
        />
        <h1 className="text-4xl font-semibold">{profile.name}</h1>
        <p className="mt-1 text-muted">{profile.kicker.join(" · ")}</p>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed">{profile.hero}</p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-muted">
          {profile.meta.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        <ul className="mt-6 flex gap-8">
          {profile.stats.map((s) => (
            <li key={s.label}>
              <strong>{s.value}</strong> {s.label}
            </li>
          ))}
        </ul>
        <ul className="mt-6 flex flex-wrap gap-6">
          <li>
            {links.resume ? (
              <a className={link} href={links.resume}>
                Resume
              </a>
            ) : (
              <Copy>[TODO: resume PDF]</Copy>
            )}
          </li>
          <li>
            <a className={link} href={`mailto:${links.email}`}>
              Email
            </a>
          </li>
          <li>
            <a className={link} href={links.linkedin} rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a className={link} href={links.github} rel="noopener noreferrer">
              GitHub
            </a>
          </li>
        </ul>
      </header>

      <section aria-labelledby="work">
        <h2 id="work" className={h2}>
          Work
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.slug} className="rounded-xl border border-line bg-surface p-5">
              <h3 className="text-lg font-semibold">
                {p.title}
                {p.badge && (
                  <span className="ml-2 rounded-full bg-plum px-2 py-0.5 text-xs text-bg">
                    {p.badge}
                  </span>
                )}
              </h3>
              <p className="mt-1">{p.outcome}</p>
              <p className="mt-3 text-sm text-muted">
                <Copy>{`${p.role}, ${p.context}, ${p.dates}`}</Copy>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="think">
        <h2 id="think" className={h2}>
          How I think
        </h2>
        <ol className="list-decimal space-y-3 pl-5">
          {steps.map((s) => (
            <li key={s.title}>
              <strong>{s.title}</strong>
              <p className="text-muted">{s.evidence.join(". ")}.</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="timeline">
        <h2 id="timeline" className={h2}>
          Timeline
        </h2>
        {timeline.map((t) => (
          <div key={t.period} className="mb-6">
            <h3 className="font-semibold">{t.period}</h3>
            <ul>
              {t.entries.map((e) => (
                <li key={e.org + e.role} className="mt-2">
                  {e.role === e.org ? e.org : `${e.role}, ${e.org}`}{" "}
                  <span className="text-muted">({e.dates})</span>
                  {e.line && <p className="text-muted">{e.line}</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <h3 className="font-semibold">Hackathons</h3>
        <ul>
          {hackathons.map((h) => (
            <li key={h.name}>
              <Copy>{`${h.name}: ${h.project}`}</Copy>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-16 border-t border-line pt-6">
        <h2 className="text-2xl font-semibold">Let&apos;s talk</h2>
        <a className={link} href={`mailto:${links.email}`}>
          {links.email}
        </a>
      </footer>
    </main>
  );
}
