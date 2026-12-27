import Image from "next/image";
import { shots } from "@/content/gallery";
import { highlights, links, profile, steps } from "@/content/profile";
import { projects } from "@/content/projects";
import { hackathons, timeline } from "@/content/timeline";
import { Actions } from "./components/actions";
import { Copy } from "./components/copy";
import { CopyEmail } from "./components/copy-email";
import { Highlights } from "./components/highlights";
import { PhotoGlobe } from "./components/photo-globe";
import { PhotoRows } from "./components/photo-rows";
import { ProfileHeader } from "./components/profile-header";
import { TopBar } from "./components/top-bar";
import { WorkGrid, type Tile } from "./components/work-grid";

// p = project, l = life photo
const order = "pplplpplplpl";

function feed(): Tile[] {
  const work = [...projects];
  const life = shots("feed", 5, 31);
  return [...order].map((kind) => {
    if (kind === "l") return { shot: life.shift()! };
    const project = work.shift()!;
    return { project, shot: shots(project.slug, 1, projects.indexOf(project) * 3 + 2)[0] };
  });
}

export default function Home() {
  const rows = shots("rows", 16, 60);
  return (
    <div id="top">
      <TopBar />
      <main>
        <ProfileHeader />
        <Highlights stories={highlights.map((label, i) => ({ label, shots: shots(label, 3, i * 4 + 1) }))} />

        <section id="work" aria-label="Work" className="wrap border-t border-line pt-5">
          <WorkGrid tiles={feed()} />
        </section>

        {/* Stays dark in both themes, so the photos glow. */}
        <section id="photos" className="mt-28 bg-[#130c11] pt-20 pb-6 text-[#f7eee2]">
          <div className="wrap">
            <h2 className="title">My camera roll</h2>
            <p className="mt-3 text-lg text-[#b9a7af]">
              Drag to wander, pinch or tap the buttons to zoom, and open any photo you like.
            </p>
          </div>
          <PhotoGlobe shots={shots("dump", 24, 11)} />
        </section>

        <section className="pt-24">
          <div className="wrap mb-9">
            <h2 className="title">Life, captioned</h2>
            <p className="mt-3 text-lg text-muted pointer-coarse:hidden">Move your mouse along a row to steer it.</p>
          </div>
          <PhotoRows rows={[rows.slice(0, 8), rows.slice(8)]} />
        </section>

        <section id="think" className="wrap pt-32">
          <h2 className="title">How I think</h2>
          <ol className="mt-10 grid gap-8 lg:grid-cols-5 lg:gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-2 border-plum pt-4">
                <h3 className="font-display text-2xl leading-tight">
                  <span className="mr-2 text-gold lg:mb-2 lg:block">{i + 1}</span>
                  {s.title}
                </h3>
                {s.evidence.map((e) => (
                  <p key={e} className="mt-3 text-[15px] leading-snug text-muted">
                    {e}
                  </p>
                ))}
              </li>
            ))}
          </ol>
        </section>

        <section id="timeline" className="wrap pt-32">
          <h2 className="title mb-10">Timeline</h2>
          {timeline.map((t) => (
            <div key={t.period} className="grid gap-x-10 gap-y-4 border-t border-line py-8 md:grid-cols-[240px_1fr]">
              <h3 className="font-semibold text-plum">{t.period}</h3>
              <ul className="grid gap-6">
                {t.entries.map((e) => (
                  <li key={e.org + e.role} className="grid gap-x-6 sm:grid-cols-[1fr_auto]">
                    <p className="text-xl font-semibold">{e.role}</p>
                    <p className="text-muted sm:text-right">{e.dates}</p>
                    {e.org !== e.role && <p className="text-muted">{e.org}</p>}
                    {e.line && <p className="mt-1 sm:col-span-2">{e.line}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="grid gap-x-10 gap-y-4 border-y border-line py-8 md:grid-cols-[240px_1fr]">
            <h3 className="font-semibold text-plum">Hackathons</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {hackathons.map((h) => (
                <li key={h.name} className="rounded-xl bg-surface px-5 py-4">
                  <p className="font-semibold">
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

        <section id="talk" className="wrap grid items-end gap-x-10 pt-32 md:grid-cols-[1fr_auto]">
          <div className="pb-16">
            <h2 className="title">Let&apos;s talk</h2>
            <p className="mt-4 mb-6 text-lg break-words text-muted">{links.email}</p>
            <div className="flex flex-wrap gap-2">
              <CopyEmail email={links.email} />
              <Actions />
            </div>
          </div>
          <Image
            src={profile.avatar.src}
            alt=""
            width={340}
            height={340}
            className="-mb-[22px] justify-self-center"
          />
        </section>
      </main>
      <footer className="relative border-t border-line bg-bg py-8 text-muted">
        <p className="wrap">Mahek Abdul-Wahid</p>
      </footer>
    </div>
  );
}
