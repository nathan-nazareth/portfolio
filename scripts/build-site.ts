/**
 * Build the static site into `dist/`.
 *
 * Imports only package entry points — the boundary rules in
 * `.dependency-cruiser.cjs` enforce that.
 */
import { existsSync, statSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { PROJECTS, SHOT_FILES } from "../src/packages/projects/index.ts";
import {
  FAVICON,
  FONT_FILES,
  HEADERS,
  OG_CARDS,
  ROBOTS,
  SITEMAP,
  STYLES,
  renderAbout,
  renderIndex,
  renderNotFound,
  renderProject,
  renderThanks,
} from "../src/packages/site/index.ts";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "dist");

let built = 0;

const write = async (relative: string, contents: string | Uint8Array): Promise<void> => {
  const target = join(OUT, relative);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents);
  built += 1;
};

const htmlFiles = async (dir: string): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? htmlFiles(path) : path.endsWith(".html") ? [path] : [];
    }),
  );
  return files.flat();
};

/** The file a site-relative path is served from, if there is one. */
const resolve = (path: string): string | undefined => {
  const candidates = path === "/" ? ["index.html"] : [path, `${path}.html`];
  for (const candidate of candidates) {
    const target = join(OUT, candidate);
    if (existsSync(target) && statSync(target).isFile()) return target;
  }
  return undefined;
};

/** Fails the build when a page links to something the site does not serve. */
const checkInternalLinks = async (): Promise<void> => {
  const problems: string[] = [];
  const served = new Map<string, string>();

  const htmlAt = async (target: string): Promise<string> => {
    let html = served.get(target);
    if (html === undefined) {
      html = await readFile(target, "utf8");
      served.set(target, html);
    }
    return html;
  };

  for (const file of await htmlFiles(OUT)) {
    const html = await readFile(file, "utf8");
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (!ref.startsWith("/") || ref.includes("..")) continue;
      const [path, fragment] = ref.split("#");
      const target = resolve(path);
      if (target === undefined) {
        problems.push(`${relative(OUT, file)}: "${ref}" is not served`);
        continue;
      }
      if (fragment === undefined) continue;
      if (!(await htmlAt(target)).includes(`id="${fragment}"`)) {
        problems.push(`${relative(OUT, file)}: "${ref}" has no target with that id`);
      }
    }
  }

  if (problems.length > 0) throw new Error(`broken internal links:\n${problems.join("\n")}`);
};

await rm(OUT, { recursive: true, force: true });

await write("index.html", renderIndex());
await write("about.html", renderAbout());
await write("thanks.html", renderThanks());
await write("styles.css", STYLES);
await write("favicon.svg", FAVICON);
await write("robots.txt", ROBOTS);
await write("sitemap.xml", SITEMAP);
await write("404.html", renderNotFound());
await write("_headers", HEADERS);

for (const project of PROJECTS) {
  await write(`projects/${project.slug}.html`, renderProject(project));
}

for (const font of FONT_FILES) {
  await write(font.route, font.bytes);
}

for (const card of OG_CARDS) {
  await write(card.route, card.bytes);
}

for (const shot of SHOT_FILES) {
  await write(shot.route, shot.bytes);
}

await checkInternalLinks();

console.log(`built ${built} files into ${OUT}`);
