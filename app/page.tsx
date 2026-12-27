import Image from "next/image";
import { links, profile } from "@/content/profile";
import { hackathons, timeline } from "@/content/timeline";
import { verbs } from "@/content/verbs";
import { Actions } from "./components/actions";
import { Copy } from "./components/copy";
import { CopyEmail } from "./components/copy-email";
import { TopBar } from "./components/top-bar";
import { WorkGrid } from "./components/work-grid";
import { World } from "./components/world";

export default function Home() {
  return (
    <>
      <TopBar />
      <main>
        <World />

        {/* Pulled up under the last screen of the planet, where the tiles land. */}
        <section id="work" aria-label="Work" className="relative z-10 -mt-[max(100svh,560px)] scroll-mt-0">
          <div className="wrap pt-24">
            <div data-intro>
              <h2 className="title mb-4">The same world, laid flat</h2>
            </div>
            <WorkGrid />
          </div>
        </section>

        <section id="timeline" className="wrap pt-36">
          <h2 className="title">The ground so far</h2>
          <ul className="mt-5 mb-12 flex flex-wrap gap-x-6 gap-y-2 text-muted">
            {verbs.map((v) => (
              <li key={v.id} className="flex items-center gap-2">
                <span className="size-3 rounded-full" style={{ background: `var(--${v.id})` }} />
                {v.id}
              </li>
            ))}
          </ul>
          {timeline.map((t) => (
            <div key={t.period} className="grid gap-x-10 gap-y-5 border-t border-line py-9 md:grid-cols-[240px_1fr]">
              <h3 className="font-semibold text-muted">{t.period}</h3>
              <ul className="grid gap-8">
                {t.entries.map((e) => (
                  <li key={e.org + e.role} className="relative grid gap-x-6 pl-6 sm:grid-cols-[1fr_auto]">
                    <span
                      className="absolute top-2 bottom-1 left-0 w-1.5 rounded-full"
                      style={{ background: `var(--${e.verb})` }}
                    />
                    <p className="font-display text-2xl leading-tight md:text-[28px]">
                      {e.role}
                      <span className="sr-only"> ({e.verb})</span>
                    </p>
                    <p className="text-muted sm:text-right">{e.dates}</p>
                    {e.org !== e.role && <p className="text-muted">{e.org}</p>}
                    {e.line && <p className="mt-1 sm:col-span-2">{e.line}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="grid gap-x-10 gap-y-5 border-t border-line py-9 md:grid-cols-[240px_1fr]">
            <h3 className="font-semibold text-muted">Four hackathons</h3>
            <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
              {hackathons.map((h) => (
                <li key={h.name} className="relative pl-6">
                  <span className="absolute top-2 bottom-1 left-0 w-1.5 rounded-full bg-build" />
                  <p className="font-display text-2xl leading-tight">
                    <Copy>{h.name}</Copy>
                  </p>
                  <p className="text-muted">
                    <Copy>{h.project}</Copy>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="talk" className="relative mt-24 overflow-hidden pt-16">
          <div className="wrap text-center">
            <h2 className="font-display text-[clamp(48px,8vw,116px)] leading-[0.95] tracking-[-0.025em]">Let&apos;s talk</h2>
            <p className="mt-5 mb-6 text-lg break-words text-muted">{links.email}</p>
            <div className="flex flex-wrap justify-center gap-2 *:justify-center">
              <CopyEmail email={links.email} />
              <Actions />
            </div>
          </div>
          <div className="relative mt-10 h-[430px] md:h-[500px]">
            <div className="horizon" />
            <Image
              src={profile.avatar.src}
              alt=""
              width={640}
              height={640}
              className="absolute top-0 left-1/2 w-[270px] -translate-x-1/2"
            />
            <p className="absolute inset-x-0 bottom-8 text-center text-[#b9a7af]">Mahek Abdul-Wahid</p>
          </div>
        </section>
      </main>
    </>
  );
}
