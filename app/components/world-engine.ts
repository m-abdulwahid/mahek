/**
 * The planet. One wall of photos with one adjustable property, curvature:
 * curled up it is the world Mahek stands on, at zero it is the flat project feed.
 *
 * Scroll position picks the pose: 0 opening, 1 to 4 the parts of her sentence, 5 laid flat.
 */

export const COLS = 16;
export const ROWS = 12;
const LAST = 5;
const PERSPECTIVE = 1400;
const WALK = 0.6; // her size in the chapters, next to the opening

/** Where each continent's middle sits on the wall, in tiles. Order: spot, build, lead, tell. */
const HEARTS: [number, number][] = [
  [3, 2],
  [11, 2],
  [11, 8],
  [3, 8],
];
const KINDS = ["spot", "build", "lead", "tell", "life"];

/** The block of tiles that becomes the top of the feed. */
export const patch = (cols: number) => ({ left: cols === 3 ? 6 : 7, top: 5 });

const clamp = (n: number, lo = 0, hi = 1) => Math.min(Math.max(n, lo), hi);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const around = (n: number, size: number) => ((((n + size / 2) % size) + size) % size) - size / 2;

type Parts = {
  journey: HTMLElement;
  stage: HTMLElement;
  lens: HTMLElement;
  planet: HTMLElement;
  walker: HTMLElement;
  heroCopy: HTMLElement;
  panels: HTMLElement[];
  feed: HTMLElement;
  rings: HTMLElement[];
  onOpen: (shotId: string) => void;
  onColumns: (n: number) => void;
};

export function startWorld(el: Parts) {
  const { journey, stage, lens, planet, walker, feed } = el;
  const tiles = [...lens.children] as HTMLElement[];
  const kinds = tiles.map((t) => KINDS.indexOf(t.dataset.kind!));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let m = measure();
  let p = target();
  let raf = 0;
  let last = 0;
  let scrolledAt = -1e9;
  let intro = calm || p > 0.05 ? 0 : 1;
  let stride = 0;
  let was = { x: 0, y: 0 };
  // The visitor's own spin and zoom, on top of the scroll pose. Eases away as they scroll on.
  const own = { x: 0, y: 0, vx: 0, vy: 0, zoom: 1, goal: 1 };

  function measure() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const small = w < 768;
    const disc = small ? w * 0.43 : Math.min(h * 0.335, w * 0.27); // planet radius as seen
    const R = disc ** 2 / PERSPECTIVE + Math.sqrt(disc ** 4 / PERSPECTIVE ** 2 + disc ** 2);
    const tw = R * (small ? 0.42 : 0.33);
    const gap = R * 0.026;
    const base = tw * 1.35; // drawn larger than shown, so growing stays sharp

    const list = feed.querySelector<HTMLElement>("[data-feed]")!;
    const first = list.firstElementChild as HTMLElement;
    const style = getComputedStyle(list);
    const cols = style.gridTemplateColumns.split(" ").length;
    const cell = first.getBoundingClientRect();
    const feedGap = parseFloat(style.columnGap);
    const feedTop = cell.top - feed.getBoundingClientRect().top;

    const flat = cell.width / base;
    lens.style.setProperty("--w", `${base}px`);
    lens.style.setProperty("--r", `${(small ? 12 : 16) / flat}px`);
    planet.style.width = planet.style.height = `${disc * 2}px`;
    const size = small ? 170 : Math.min(h * 0.36, 320);
    walker.style.width = `${size}px`;

    const heroZoom = small ? 1.7 : Math.max(1.6, (w * 0.42) / disc);
    const copyEnds = el.heroCopy.offsetTop + el.heroCopy.offsetHeight;
    const horizon = small ? Math.max(h * 0.84, copyEnds + size * 0.86) : h * 0.7;
    const corner = patch(cols);
    // On phones the words sit above the planet, so it starts where the longest of them ends.
    const wordsEnd = Math.max(...el.panels.map((p) => p.firstElementChild!.getBoundingClientRect().bottom - p.getBoundingClientRect().top));
    const chapterY = small ? Math.max(h * 0.72, wordsEnd + size * WALK * 0.86 + disc) : h * 0.62;
    const pose = (x: number, y: number, s: number, at: number[]) => ({ x, y, s, c: at[0], r: at[1] });
    const beside = HEARTS.map((at) => pose(small ? w / 2 : w * 0.71, chapterY, 1, at));
    el.onColumns(cols);
    return {
      w, h, R, disc, size, cols, corner,
      edge: Math.acos(R / (R + PERSPECTIVE)) + 0.03,
      curled: { x: tw + gap, y: tw * 1.25 + gap, s: tw / base },
      flat: { x: cell.width + feedGap, y: cell.height + feedGap, s: flat },
      poses: [
        // Looking slightly south, so the corner where all four continents meet faces up.
        pose(w / 2, horizon + disc * heroZoom, heroZoom, [7, 6.6]),
        ...beside,
        pose(w / 2, h / 2, 1, [
          corner.left + (cols - 1) / 2,
          corner.top - (feedTop + cell.height / 2 - h / 2) / (cell.height + feedGap),
        ]),
      ],
    };
  }

  function target() {
    const at = clamp(-journey.getBoundingClientRect().top / stage.clientHeight, 0, LAST);
    return calm ? Math.round(at) : at;
  }

  function draw(dt: number) {
    const i = Math.min(Math.floor(p), LAST - 1);
    const unroll = i === LAST - 1 ? inOut(clamp((p - LAST + 0.86) / 0.86)) : 0;
    const t = i === LAST - 1 ? unroll : smooth(clamp((p - i - 0.22) / 0.56));
    const a = m.poses[i];
    const b = m.poses[i + 1];
    const rise = intro ** 4;
    const x = mix(a.x, b.x, t);
    const y = mix(a.y, b.y, t) + rise * m.h * 0.45;
    const s = mix(a.s, b.s, t);
    const curl = 1 - unroll;
    const c = mix(a.c, b.c, t) + own.x * curl - rise * 2.4;
    const r = mix(a.r, b.r, t) + own.y * curl;
    const zoom = mix(own.zoom, 1, unroll);
    const px = mix(m.curled.x * zoom, m.flat.x, unroll);
    const py = mix(m.curled.y * zoom, m.flat.y, unroll);
    const size = mix(m.curled.s * zoom, m.flat.s, unroll);
    const k = curl / m.R;
    const done = unroll === 1;

    // How strongly each kind is lit in this pose.
    const lit = (pose: number, kind: number) => (pose === 0 || pose === LAST || kind === pose - 1 ? 1 : 0.2);
    const light = KINDS.map((_, n) => mix(lit(i, n), lit(i + 1, n), t));

    lens.style.transform = planet.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    lens.style.visibility = done ? "hidden" : "visible";
    planet.style.opacity = String(1 - clamp(unroll * 5));
    if (feed.dataset.state !== (done ? "flat" : "curled")) feed.dataset.state = done ? "flat" : "curled";

    if (!done)
      tiles.forEach((tile, n) => {
        const col = n % COLS;
        const row = Math.floor(n / COLS);
        const dx = around(col - c, COLS) * px;
        const dy = around(row + (col % 2) * 0.5 * curl - r, ROWS) * py;
        const dist = Math.hypot(dx, dy);
        const angle = dist * k;
        if (angle > m.edge || Math.abs(dx) > m.w * 1.2 || Math.abs(dy) > m.h * 1.2) {
          tile.style.display = "none";
          return;
        }
        const pc = col - m.corner.left;
        const stays = pc >= 0 && pc < m.cols && row >= m.corner.top && row < m.corner.top + 12 / m.cols;
        const rim = 1 - 0.72 * smooth(clamp((angle - 0.75) / (m.edge - 0.75)));
        const leave = stays ? 1 : 1 - clamp((unroll - 0.5) / 0.4);
        const out = angle < 1e-4 ? 1 : Math.sin(angle) / angle;
        const spin = angle < 1e-4 ? "" : ` rotate3d(${-dy / dist}, ${dx / dist}, 0, ${angle}rad)`;
        tile.style.display = "block";
        tile.style.opacity = String(rim * leave * light[kinds[n]]);
        tile.style.transform = `translate3d(${dx * out}px, ${dy * out}px, ${k ? (Math.cos(angle) - 1) / k : 0}px)${spin} scale(${size * mix(1, out, 0.6)}) translate(-50%, -50%)`;
        const named = unroll < 0.1 && dist * s < m.disc * 0.62 && light[kinds[n]] > 0.6 && p > 0.6;
        if (named !== tile.hasAttribute("data-near")) tile.toggleAttribute("data-near", named);
      });

    // She walks when the ground moves, and hops off as it unrolls.
    const pace = dt ? Math.min(Math.hypot(c - was.x, r - was.y) / dt, 0.02) / 0.02 : 0;
    was = { x: c, y: r };
    stride += pace * dt * 0.016;
    const step = calm ? 0 : Math.min(pace * 2.2, 1);
    const tall = m.size * mix(i === 0 ? 1 : WALK, WALK, t);
    const foot = y - m.disc * s + tall * 0.012 - Math.abs(Math.sin(stride)) * step * 9 - clamp(unroll * 3) * 130;
    walker.style.transform = `translate3d(${x}px, ${foot}px, 0) translate(-50.5%, -93.4%) rotate(${Math.sin(stride) * step * 4}deg) scale(${tall / m.size})`;
    walker.style.opacity = String(1 - clamp(unroll * 3.4));

    el.rings.forEach((ring, n) => {
      ring.style.setProperty("--fill", String(clamp(p - n - 0.5)));
      const here = Math.round(p) === n + 1;
      if (here !== ring.hasAttribute("aria-current")) {
        if (here) ring.setAttribute("aria-current", "step");
        else ring.removeAttribute("aria-current");
      }
    });
    // Words fade before they cross the planet or the menu.
    const at = clamp(-journey.getBoundingClientRect().top / stage.clientHeight, 0, LAST);
    [el.heroCopy, ...el.panels].forEach((panel, n) => {
      panel.style.opacity = String(1 - clamp((Math.abs(at - n) - 0.16) / 0.24));
    });
    const verb = Math.round(p);
    const here = verb >= 1 && verb <= 4 ? KINDS[verb - 1] : "lead";
    if (stage.dataset.here !== here) stage.dataset.here = here;
    stage.toggleAttribute("data-flat", unroll > 0.05);
    stage.toggleAttribute("data-opening", p < 0.5);
  }

  function tick(now: number) {
    const dt = clamp(now - last, 0, 40); // the first frame can be stamped before wake()
    last = now;
    const goal = target();
    p = calm || Math.abs(goal - p) < 0.0008 ? goal : p + (goal - p) * (1 - Math.exp(-dt / 85));
    intro = Math.max(0, intro - dt / 1500);
    if (!pointers.size) {
      own.x -= own.vx * dt;
      own.y -= own.vy * dt;
      const drag = Math.exp(-dt / 325);
      own.vx *= drag;
      own.vy *= drag;
      if (now - scrolledAt < 250) {
        const settle = Math.exp(-dt / 200);
        own.x *= settle;
        own.y *= settle;
        own.goal = 1 + (own.goal - 1) * settle;
      }
    }
    own.zoom += (own.goal - own.zoom) * (calm ? 1 : 1 - Math.exp(-dt / 110));
    if (Math.abs(own.goal - own.zoom) < 0.001) own.zoom = own.goal;
    draw(dt);
    const busy =
      p !== goal || intro > 0 || pointers.size || own.zoom !== own.goal ||
      Math.hypot(own.vx, own.vy) > 0.00005 || now - scrolledAt < 250;
    raf = busy ? requestAnimationFrame(tick) : 0;
    if (!busy) draw(0);
  }
  function wake() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  /* ---- hands ---- */

  const pointers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  let movedAt = 0;
  const step = () => {
    const s = m.poses[Math.min(Math.round(p), LAST - 1)].s * own.zoom;
    return { x: m.curled.x * s, y: m.curled.y * s };
  };
  const zoomTo = (z: number) => {
    own.goal = clamp(z, 0.62, 2.2);
    wake();
  };

  const listen = new AbortController();
  const on = { signal: listen.signal };
  stage.addEventListener("pointerdown", (e) => {
    if (e.button || (e.target as HTMLElement).closest("button")) return;
    if (!pointers.size) travelled = 0;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    own.vx = own.vy = 0;
    wake();
  }, on);
  stage.addEventListener("pointermove", (e) => {
    const was = pointers.get(e.pointerId);
    if (!was) return;
    const dx = e.clientX - was.x;
    const dy = e.clientY - was.y;
    const unit = step();
    const share = pointers.size;
    if (share === 2) {
      const other = [...pointers].find(([id]) => id !== e.pointerId)![1];
      const before = Math.hypot(was.x - other.x, was.y - other.y);
      const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      own.zoom = own.goal = clamp((own.zoom * after) / Math.max(before, 1), 0.62, 2.2);
      travelled += 10;
    }
    own.x -= dx / unit.x / share;
    own.y -= dy / unit.y / share;
    travelled += Math.hypot(dx, dy);
    const now = performance.now();
    const dt = Math.max(now - movedAt, 8);
    movedAt = now;
    own.vx = share === 1 ? dx / unit.x / dt : 0;
    own.vy = share === 1 ? dy / unit.y / dt : 0;
    if (travelled > 4 && !stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId);
    was.x = e.clientX;
    was.y = e.clientY;
  }, on);
  const release = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return;
    if (calm || pointers.size || e.type === "pointercancel" || performance.now() - movedAt > 50) own.vx = own.vy = 0;
    wake();
  };
  addEventListener("pointerup", release, on);
  addEventListener("pointercancel", release, on);
  stage.addEventListener("click", (e) => {
    const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-shot]");
    if (tile && travelled <= 4) el.onOpen(tile.dataset.shot!);
  }, on);
  stage.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return; // ordinary scrolling belongs to the page
    e.preventDefault();
    zoomTo(own.goal * Math.exp(-e.deltaY * 0.01));
  }, { ...on, passive: false });
  addEventListener("scroll", () => {
    const r = journey.getBoundingClientRect();
    if (r.bottom < -200) return;
    scrolledAt = performance.now();
    wake();
  }, { ...on, passive: true });
  // Tabbing into the feed before it has unrolled takes you to where it has.
  feed.addEventListener("focusin", () => {
    if (feed.dataset.state === "curled") feed.scrollIntoView({ block: "start", behavior: "instant" });
  }, on);

  const ro = new ResizeObserver(() => {
    m = measure();
    p = target();
    draw(0);
  });
  ro.observe(stage);
  lens.style.opacity = planet.style.opacity = walker.style.opacity = "1";
  draw(0);
  wake();

  return {
    zoomBy: (f: number) => zoomTo(own.goal * f),
    turn(x: number, y: number) {
      own.x += x;
      own.y += y;
      wake();
    },
    goTo(n: number) {
      const top = journey.getBoundingClientRect().top + scrollY + n * stage.clientHeight;
      scrollTo({ top, behavior: calm ? "instant" : "smooth" });
    },
    stop() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      listen.abort();
    },
  };
}
