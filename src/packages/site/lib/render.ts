/**
 * Page rendering.
 *
 * Private: the site package reaches the project list only through the
 * `projects` package's entry point.
 */
import { PROJECTS, PROFILE, type Project } from "../../projects/index.ts";
import { SITE_URL } from "../config.ts";
import { OG_IMAGE_ALT, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "./og.ts";

const STATUS_LABEL: Record<Project["status"], string> = {
  shipped: "shipped",
  live: "live",
  "in development": "in development",
};

const escape = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// JSON-LD carries only static config, so a closing `</script>` can never occur in it.
const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: PROFILE.name,
  url: SITE_URL,
  sameAs: [PROFILE.github],
});

// Canonical URL, Open Graph extras and JSON-LD only on real pages, never on the 404.
const seoHead = (title: string, description: string, path: string): string => `
<meta property="og:url" content="${SITE_URL}${path}">
<link rel="canonical" href="${SITE_URL}${path}">
<meta property="og:image" content="${SITE_URL}/og.png">
<meta property="og:image:width" content="${OG_IMAGE_WIDTH}">
<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}">
<meta property="og:image:alt" content="${escape(OG_IMAGE_ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="theme-color" content="#f9faf7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#10171a" media="(prefers-color-scheme: dark)">
<script type="application/ld+json">${JSON_LD}</script>`;

const layout = (title: string, description: string, body: string, path?: string): string => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="website">
${path ? seoHead(title, description, path) : ""}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,550;9..144,600&display=swap">
<link rel="stylesheet" href="/styles.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="wrap">
<nav class="top" aria-label="Primary">
  <div class="wrap bar">
    <a class="home" href="/">Nathan Nazareth</a>
    <div class="links">
      <a href="/#projects">Projects</a>
      <a href="/#about">About</a>
      <a href="${PROFILE.github}">GitHub</a>
    </div>
  </div>
</nav>
</div>
<main id="main">
${body}
</main>
<footer>
<div class="wrap">
  <div class="row">
    <span>${escape(PROFILE.name)} — ${escape(PROFILE.handle)}</span>
    <span>Built with TypeScript, deployed on Cloudflare</span>
  </div>
</div>
</footer>
</body>
</html>
`;

const statusPill = (status: Project["status"]): string =>
  `<span class="status${status === "in development" ? " development" : ""}">${STATUS_LABEL[status]}</span>`;

const stackList = (project: Project): string =>
  `<ul class="stack-list">${project.stack.map((s) => `<li>${escape(s)}</li>`).join("")}</ul>`;

const linkRow = (project: Project): string => {
  const links = [...project.links];
  if (project.source) {
    links.push({ label: "Source", href: project.source });
  }
  if (links.length === 0) {
    return "";
  }
  return `<div class="links">${links
    .map((l) => `<a href="${escape(l.href)}" rel="noopener">${escape(l.label)}</a>`)
    .join("")}</div>`;
};

export const renderIndex = (): string => {
  const items = PROJECTS.map(
    (p) => `<li>
<div class="project-title">
  <h3><a href="/projects/${p.slug}">${escape(p.name)}</a></h3>
  <span class="year">${p.year}</span>
  ${statusPill(p.status)}
</div>
<p class="tagline">${escape(p.tagline)}</p>
${stackList(p)}
${linkRow(p)}
</li>`,
  ).join("\n");

  const body = `<div class="wrap">
<header class="masthead">
<h1>Games, tools and the plumbing in between.</h1>
<p class="lede">${escape(PROFILE.intro)}</p>
</header>

<section id="projects">
<h2>Selected work</h2>
<ol class="projects">
${items}
</ol>
</section>

<section id="about">
<h2>About</h2>
<div class="prose about-panel">
<p>${escape(PROFILE.note)}</p>
<p>Source for the open ones lives on <a href="${PROFILE.github}" rel="noopener">GitHub</a>.</p>
</div>
</section>
</div>`;

  return layout(
    `${PROFILE.name} — portfolio`,
    `${PROFILE.tagline} Selected work: ${PROJECTS.map((p) => p.name).join(", ")}.`,
    body,
    "/",
  );
};

export const renderProject = (project: Project): string => {
  const paragraphs = project.detail.map((d) => `<p>${escape(d)}</p>`).join("\n");
  const stack = project.stack.map((s) => `<li>${escape(s)}</li>`).join("");

  const index = PROJECTS.findIndex((p) => p.slug === project.slug);
  const prev = index > 0 ? PROJECTS[index - 1] : undefined;
  const next = index >= 0 && index < PROJECTS.length - 1 ? PROJECTS[index + 1] : undefined;
  const moreNav =
    index === -1
      ? ""
      : `<nav class="pn" aria-label="More projects">
${prev ? `<a href="/projects/${prev.slug}">&larr; ${escape(prev.name)}</a>` : "<span></span>"}
${next ? `<a href="/projects/${next.slug}">${escape(next.name)} &rarr;</a>` : "<span></span>"}
</nav>`;

  const body = `<div class="wrap">
<header class="masthead">
<p class="breadcrumb"><a href="/#projects">Projects</a> / ${escape(project.name)}</p>
<div class="project-title">
<h1>${escape(project.name)}</h1>
<span class="year">${project.year}</span>
${statusPill(project.status)}
</div>
<p class="lede">${escape(project.tagline)}</p>
${linkRow(project)}
</header>

<section>
<h2>What it is</h2>
<div class="prose">
<p>${escape(project.summary)}</p>
${paragraphs}
</div>
</section>

<section>
<h2>How it is built</h2>
<ul class="stack-list">${stack}</ul>
</section>
${moreNav}
</div>`;

  return layout(
    `${project.name} — ${PROFILE.name}`,
    project.tagline,
    body,
    `/projects/${project.slug}`,
  );
};

export const renderNotFound = (): string => {
  const body = `<div class="wrap">
<header class="masthead">
<h1>Nothing here.</h1>
<p class="lede">That page does not exist — the ones that do are in the <a href="/#projects">project list</a>.</p>
</header>
</div>`;
  return layout(`Not found — ${PROFILE.name}`, "That page does not exist.", body);
};

export const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0b7d5e"/><path d="M8 23 L16 7 L24 23" fill="none" stroke="#f9faf7" stroke-width="2.4" stroke-linejoin="round"/><path d="M11.5 18.5 H20.5" stroke="#f9faf7" stroke-width="2.4"/></svg>
`;

export const ROBOTS = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

export const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", ...PROJECTS.map((p) => `/projects/${p.slug}`)]
  .map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`)
  .join("\n")}
</urlset>
`;
