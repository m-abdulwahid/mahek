"use client";
import { links } from "@/content/profile";

const nav = [
  ["work", "#work"],
  ["photos", "#photos"],
  ["how I think", "#think"],
  ["timeline", "#timeline"],
  ["let's talk", "#talk"],
];

function flip() {
  const root = document.documentElement;
  const light = root.dataset.theme !== "light";
  if (light) root.dataset.theme = "light";
  else delete root.dataset.theme;
  try {
    localStorage.setItem("theme", light ? "light" : "dark");
  } catch {}
}

export function TopBar() {
  return (
    <div className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="wrap flex h-16 items-center gap-6 text-[15px]">
        <a href="#top" className="mr-auto font-display text-xl">
          Mahek Abdul-Wahid.
        </a>
        <nav aria-label="Sections" className="hidden gap-6 text-muted md:flex">
          {nav.map(([label, href]) => (
            <a key={href} href={href} className="hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        {links.resume && (
          <a href={links.resume} className="hidden font-semibold sm:block">
            Resume
          </a>
        )}
        <button onClick={flip} className="press rounded-full border border-line px-4 py-2 font-medium">
          <span className="light:hidden">Light</span>
          <span className="hidden light:inline">Dark</span>
          <span className="sr-only"> mode</span>
        </button>
      </div>
    </div>
  );
}
