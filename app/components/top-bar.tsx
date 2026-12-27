"use client";
import { links } from "@/content/profile";

const nav = [
  ["work", "#work"],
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
    <div className="fixed inset-x-0 top-0 z-40 bg-linear-to-b from-bg from-45% to-transparent pb-4">
      <div className="wrap flex h-18 max-w-[1320px] md:px-10 items-center gap-6 text-[15px]">
        <a href="#top" className="mr-auto font-display text-xl whitespace-nowrap">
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
