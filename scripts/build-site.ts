/**
 * Build the static site into `dist/`.
 *
 * Imports only package entry points — the boundary rules in
 * `.dependency-cruiser.cjs` enforce that.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { PROJECTS } from "../src/packages/projects/index.ts";
import {
  FAVICON,
  OG_IMAGE,
  ROBOTS,
  SITEMAP,
  STYLES,
  renderIndex,
  renderNotFound,
  renderProject,
} from "../src/packages/site/index.ts";

const OUT = join(import.meta.dirname, "..", "dist");

let built = 0;

const write = async (relative: string, contents: string | Uint8Array): Promise<void> => {
  const target = join(OUT, relative);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents);
  built += 1;
};

// Security headers applied to every served asset (Cloudflare Workers assets).
const HEADERS = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'
`;

await write("index.html", renderIndex());
await write("styles.css", STYLES);
await write("favicon.svg", FAVICON);
await write("robots.txt", ROBOTS);
await write("sitemap.xml", SITEMAP);
await write("og.png", OG_IMAGE);
await write("404.html", renderNotFound());
await write("_headers", HEADERS);

for (const project of PROJECTS) {
  await write(`projects/${project.slug}.html`, renderProject(project));
}

console.log(`built ${built} files into ${OUT}`);
