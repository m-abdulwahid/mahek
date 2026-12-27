// Turns approved photos from photos-inbox/ into web-ready files in public/photos/
// and records in content/photos.ts. Usage: npm run photos [-- --root <dir>]
//
// Only rows marked "ok to post: yes" in photos-inbox/captions.md are used.
// All metadata (GPS, camera, timestamps) is removed, then checked.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const rootArg = process.argv.indexOf("--root");
const root = path.resolve(rootArg > -1 ? process.argv[rootArg + 1] : ".");
const inbox = path.join(root, "photos-inbox");
const outDir = path.join(root, "public/photos");
const recordsFile = path.join(root, "content/photos.ts");
const captionsFile = path.join(inbox, "captions.md");
const ALT_TODO = "[TODO: alt text]";

if (!existsSync(captionsFile)) {
  console.error("No photos-inbox/captions.md here, so nothing was changed.");
  process.exit(1);
}

const slugify = (file) =>
  path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const rows = readFileSync(captionsFile, "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => {
    const [file, caption = "", category = "", ok = ""] = l.split("|").map((c) => c.trim());
    return { file, caption, category, approved: /^ok to post:\s*yes$/i.test(ok), slug: slugify(file) };
  });

const slugs = new Set();
for (const r of rows) {
  if (!r.slug || slugs.has(r.slug)) {
    console.error(`"${r.file}" clashes with another photo's name. Rename one of them.`);
    process.exit(1);
  }
  slugs.add(r.slug);
}

mkdirSync(outDir, { recursive: true });
const existing = existsSync(recordsFile)
  ? (await import(pathToFileURL(recordsFile).href)).photos
  : [];
const records = new Map(existing.map((p) => [p.id, p]));
const tmp = mkdtempSync(path.join(tmpdir(), "photos-"));
const report = { done: [], skipped: [], removed: [] };

/** sharp's prebuilt binary can't open iPhone HEIC files; macOS can. */
function readable(file) {
  if (!/\.hei[cf]$/i.test(file)) return file;
  if (process.platform !== "darwin") throw new Error("HEIC needs macOS. Export it as JPEG first.");
  const jpg = path.join(tmp, `${slugify(file)}.jpg`);
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "100", file, "--out", jpg], { stdio: "ignore" });
  return jpg;
}

try {
  for (const r of rows) {
    const out = path.join(outDir, `${r.slug}.jpg`);
    if (!r.approved) {
      // Approval can be taken back: a "no" also removes a photo already published.
      if (records.delete(r.slug)) report.removed.push(r.file);
      rmSync(out, { force: true });
      report.skipped.push(`${r.file}: not marked "ok to post: yes"`);
      continue;
    }
    const src = path.join(inbox, r.file);
    if (!existsSync(src)) {
      report.skipped.push(`${r.file}: file not found`);
      continue;
    }

    const { data, info } = await sharp(readable(src))
      .rotate() // apply the EXIF rotation before it is stripped
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .toColourspace("srgb")
      .jpeg({ quality: 80, progressive: true, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });

    const meta = await sharp(data).metadata();
    const leaked = ["exif", "xmp", "iptc", "icc"].filter((k) => meta[k]);
    if (leaked.length) throw new Error(`${r.file} still contains ${leaked.join(", ")}. Not saved.`);
    writeFileSync(out, data);

    const blur = await sharp(data).resize(16).jpeg({ quality: 50 }).toBuffer();
    const old = records.get(r.slug);
    records.set(r.slug, {
      id: r.slug,
      src: `/photos/${r.slug}.jpg`,
      width: info.width,
      height: info.height,
      blurDataURL: `data:image/jpeg;base64,${blur.toString("base64")}`,
      alt: old?.alt ?? ALT_TODO,
      caption: r.caption,
      category: r.category,
      focus: old?.focus ?? "50% 50%",
      ...(old?.date && { date: old.date }),
    });
    report.done.push({ file: r.file, before: statSync(src).size, after: data.length });
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const listed = new Set(rows.map((r) => r.file));
for (const f of readdirSync(inbox))
  if (f !== "captions.md" && !f.startsWith(".") && !listed.has(f))
    report.skipped.push(`${f}: no line in captions.md`);

writeFileSync(
  recordsFile,
  `// Written by scripts/photos.mjs. Hand edits to alt, focus and date are kept.
import type { Photo } from "./types";

export const photos: Photo[] = ${JSON.stringify([...records.values()], null, 2)};
`,
);

const kb = (n) => `${Math.round(n / 1024)} KB`;
for (const d of report.done) console.log(`✓ ${d.file}  ${kb(d.before)} → ${kb(d.after)}`);
for (const s of report.skipped) console.log(`- skipped ${s}`);
for (const r of report.removed) console.log(`- removed from the site: ${r}`);
const noAlt = [...records.values()].filter((p) => p.alt === ALT_TODO).map((p) => p.id);
if (noAlt.length) console.log(`Needs alt text: ${noAlt.join(", ")}`);
console.log(`${report.done.length} processed, ${records.size} on the site.`);
