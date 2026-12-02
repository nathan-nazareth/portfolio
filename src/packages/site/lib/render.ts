/**
 * Page rendering.
 *
 * Private: the site package reaches the project list only through the
 * `projects` package's entry point.
 */
import { PROJECTS, PROFILE, type Project } from "../../projects/index.ts";
import { SITE_URL } from "../config.ts";
import { JSON_LD } from "./jsonld.ts";
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, ogCard, type OgCard } from "./og.ts";
import { ABOUT_DESCRIPTION, ABOUT_LEAD, CONTACT_INTRO, LEDE, PANEL } from "./profile.ts";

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


// Canonical URL, Open Graph extras and JSON-LD only on real pages, never on the 404.
const seoHead = (title: string, description: string, path: string, image: OgCard): string => `
<meta property="og:url" content="${SITE_URL}${path}">
<meta property="og:site_name" content="${escape(PROFILE.name)}">
<link rel="canonical" href="${SITE_URL}${path}">
<meta property="og:image" content="${SITE_URL}/${image.route}">
<meta property="og:image:width" content="${OG_IMAGE_WIDTH}">
<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}">
<meta property="og:image:alt" content="${escape(image.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="theme-color" content="#f9faf7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#10171a" media="(prefers-color-scheme: dark)">
<script type="application/ld+json">${JSON_LD}</script>`;

type Page = {
  title: string;
  description: string;
  body: string;
  /** The page's address on the site; absent on the 404. */
  path?: string;
  /** The preview card the page shows when it is shared. */
  image?: OgCard;
  /** Set on pages that should stay out of the index. */
  robots?: string;
  /** The screenshot on the page, preloaded because it is the largest paint. */
  preload?: string;
};

const layout = ({ title, description, body, path, image, robots, preload }: Page): string => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">${robots ? `
<meta name="robots" content="${escape(robots)}">` : ""}
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="website">
${path && image ? seoHead(title, description, path, image) : ""}
<link rel="stylesheet" href="/styles.css">
<link rel="preload" href="/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>${preload === undefined ? "" : `
<link rel="preload" href="/${escape(preload)}" as="image">`}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<nav class="top" aria-label="Primary">
  <div class="wrap bar">
    <a class="home" href="/">Nathan Nazareth</a>
    <div class="links">
      <a href="/#projects">Projects</a>
      <a href="/about">About</a>
      <a href="/about#contact">Contact</a>
      <a href="${escape(PROFILE.github)}">GitHub</a>${PROFILE.email ? `
      <a href="mailto:${escape(PROFILE.email)}">Email</a>` : ""}
    </div>
  </div>
</nav>
<main id="main">
${body}
</main>
<footer>
<div class="wrap">
  <div class="row">
    <span>${escape(PROFILE.name)} — ${escape(PROFILE.handle)}</span>${PROFILE.email ? `
    <span><a href="mailto:${escape(PROFILE.email)}">${escape(PROFILE.email)}</a></span>` : ""}
    <span><a href="/about">About</a></span>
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
<p class="lede">${escape(LEDE)}</p>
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
<p>${escape(PANEL)}</p>
<p>${escape(PROFILE.note)}</p>
<p>Source for the open ones lives on <a href="${escape(PROFILE.github)}" rel="noopener">GitHub</a>.</p>
<p class="panel-links"><a href="/about">More about me</a><a href="/about#contact">Send me a message</a></p>
</div>
</section>
</div>`;

  return layout({
    title: `${PROFILE.name} — portfolio`,
    description: `${PROFILE.tagline} Selected work: ${PROJECTS.map((p) => p.name).join(", ")}.`,
    body,
    path: "/",
    image: ogCard(""),
  });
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
${project.shot === undefined ? "" : `<figure class="shot">
<img src="/${escape(project.shot.route)}" alt="${escape(project.shot.alt)}" width="${project.shot.width}" height="${project.shot.height}" decoding="async" fetchpriority="high">
</figure>`}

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

  return layout({
    title: `${project.name} — ${PROFILE.name}`,
    description: project.tagline,
    body,
    path: `/projects/${project.slug}`,
    image: ogCard(project.slug),
    preload: project.shot?.route,
  });
};

export const renderAbout = (): string => {
  const body = `<div class="wrap">
<header class="masthead">
<h1>About</h1>
<p class="lede">${escape(ABOUT_LEAD)}</p>
</header>

<section>
<h2>What I am working on</h2>
<div class="prose">
<p>${escape(PROFILE.about.now)}</p>
<p>${escape(PROFILE.note)}</p>
</div>
</section>

<section>
<h2>How I work</h2>
<div class="prose">
<p>${escape(PROFILE.about.howIWork)}</p>
</div>
</section>

<section>
<h2>What I am looking for</h2>
<div class="prose">
<p>${escape(PROFILE.about.lookingFor)}</p>
</div>
</section>

<section id="contact">
<h2>Contact</h2>
<div class="prose">
<p>${escape(CONTACT_INTRO)}</p>
</div>
<form class="contact" action="${escape(PROFILE.about.contact.endpoint)}" method="POST">
<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" class="trap">
<input type="hidden" name="_subject" value="Portfolio message">
<input type="hidden" name="_next" value="${SITE_URL}/thanks">
<div class="field">
<label for="contact-name">Name</label>
<input id="contact-name" name="name" type="text" autocomplete="name" required>
</div>
<div class="field">
<label for="contact-email">Email</label>
<input id="contact-email" name="email" type="email" autocomplete="email" required>
</div>
<div class="field">
<label for="contact-topic">Topic</label>
<input id="contact-topic" name="topic" type="text" placeholder="What is this about?">
</div>
<div class="field">
<label for="contact-message">Message</label>
<textarea id="contact-message" name="message" rows="7" required></textarea>
</div>
<button type="submit">Send message</button>
</form>
<p class="form-note">${escape(PROFILE.about.contact.note)}</p>
</section>
</div>`;
  return layout({
    title: `About ${PROFILE.name}`,
    description: ABOUT_DESCRIPTION,
    body,
    path: "/about",
    image: ogCard(""),
  });
};

export const renderThanks = (): string => {
  const body = `<div class="wrap">
<header class="masthead">
<h1>Sent.</h1>
<p class="lede">I read everything myself and I answer it. Back to the work.</p>
</header>

<p class="panel-links"><a href="/">Back to the projects</a><a href="/about">About</a></p>
</div>`;
  return layout({
    title: `Sent — ${PROFILE.name}`,
    description: "Your message is on its way to the author.",
    body,
    robots: "noindex",
  });
};

export const renderNotFound = (): string => {
  const links = PROJECTS.map(
    (p) => `<li><a href="/projects/${p.slug}">${escape(p.name)}</a></li>`,
  ).join("\n");
  const body = `<div class="wrap">
<header class="masthead">
<h1>Nothing here.</h1>
<p class="lede">That page does not exist. The ones that do are in the <a href="/#projects">project list</a>, the <a href="/about">about page</a>, or start from one of these.</p>
</header>

<section>
<h2>Start from one of these</h2>
<ul class="notfound-links">
${links}
</ul>
</section>
</div>`;
  return layout({
    title: `Not found — ${PROFILE.name}`,
    description: "That page does not exist.",
    body,
    robots: "noindex",
  });
};

export const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#0b7d5e"/><path d="M9.5 23V9L22.5 23V9" fill="none" stroke="#f9faf7" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
`;

export const ROBOTS = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

export const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", "/about", ...PROJECTS.map((p) => `/projects/${p.slug}`)]
  .map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`)
  .join("\n")}
</urlset>
`;
