import { links } from "@/content/profile";
import { Copy } from "./copy";

const pill = "press block rounded-full px-5 py-2.5 font-semibold";

export function Actions() {
  return (
    <ul className="flex flex-wrap items-center gap-2 text-[15px]">
      <li>
        <a className={`${pill} bg-plum text-on-plum`} href={`mailto:${links.email}`}>
          Email me
        </a>
      </li>
      <li>
        {links.resume ? (
          <a className={`${pill} bg-raised`} href={links.resume}>
            Resume
          </a>
        ) : (
          <Copy>[TODO: resume PDF]</Copy>
        )}
      </li>
      <li>
        <a className={`${pill} bg-raised`} href={links.linkedin} rel="noopener noreferrer">
          LinkedIn
        </a>
      </li>
      <li>
        <a className={`${pill} bg-raised`} href={links.github} rel="noopener noreferrer">
          GitHub
        </a>
      </li>
    </ul>
  );
}
