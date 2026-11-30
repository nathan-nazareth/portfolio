/**
 * The stylesheet.
 *
 * Private: written to disk as `styles.css` at build time, never imported.
 */
export const STYLES = `
@font-face {
  font-family: "Fraunces";
  font-style: normal;
  font-weight: 500 700;
  font-display: swap;
  src: url("/fonts/fraunces-latin.woff2") format("woff2");
}

/* Georgia, scaled to Fraunces' width, so the swap does not move the text. */
@font-face {
  font-family: "Fraunces Fallback";
  src: local("Georgia"), local("Times New Roman");
  size-adjust: 106%;
  ascent-override: 97.8%;
  descent-override: 25.5%;
  line-gap-override: 0%;
}

:root {
  color-scheme: light dark;
  --paper: #f9faf7;
  --ink: #17252b;
  --muted: #52646b;
  --accent: #0b7d5e;
  --accent-deep: #0a5c46;
  --tint: #e9f1ec;
  --divider: #e3e9e3;
  --amber-bg: #fdf1dd;
  --amber-ink: #8a5a12;
  --measure: 62ch;
}

* { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font-family: ui-sans-serif, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 17px;
  line-height: 1.6;
  overflow-wrap: break-word;
  -webkit-font-smoothing: antialiased;
}

::selection { background: var(--tint); color: var(--accent-deep); }

a {
  color: var(--accent);
  text-decoration: underline;
  text-decoration-color: rgba(11, 125, 94, 0.3);
  text-underline-offset: 0.18em;
}
a:hover { color: var(--accent-deep); text-decoration-color: currentColor; }

:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 2px; }

code {
  font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  font-size: 0.88em;
}

h1, h2, h3 {
  font-family: "Fraunces", "Fraunces Fallback", ui-serif, Georgia, serif;
  font-weight: 550;
  letter-spacing: -0.012em;
  text-wrap: balance;
}

.wrap { max-width: 66ch; margin: 0 auto; padding: 0 1.5rem; }

nav.top { padding: 1.4rem 0 0; }
nav.top .bar {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1.4rem;
  flex-wrap: wrap;
}
nav.top .home {
  font-family: "Fraunces", "Fraunces Fallback", ui-serif, Georgia, serif;
  font-weight: 600;
  font-size: 1.05rem;
  color: var(--ink);
  text-decoration: none;
}
nav.top .home:hover { color: var(--accent-deep); }
nav.top .links { display: flex; gap: 1.3rem; font-size: 0.92rem; }
nav.top .links a { color: var(--muted); text-decoration: none; }
nav.top .links a:hover { color: var(--accent-deep); text-decoration: underline; text-underline-offset: 0.18em; }

header.masthead { padding: 5rem 0 3.5rem; }
h1 {
  font-size: clamp(2.5rem, 6.5vw, 3.7rem);
  line-height: 1.07;
  margin: 0 0 1.2rem;
}
.lede { font-size: 1.16rem; line-height: 1.55; color: var(--muted); margin: 0; max-width: 52ch; }
.masthead .links { margin-top: 1.8rem; display: flex; gap: 1.4rem; flex-wrap: wrap; font-size: 0.98rem; }

.breadcrumb { font-size: 0.88rem; margin: 0 0 1.2rem; }
.breadcrumb a { color: var(--muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--accent-deep); text-decoration: underline; }

section { padding: 2.6rem 0 3.4rem; }
h2 { font-size: 1.45rem; line-height: 1.2; margin: 0 0 1.6rem; }

ol.projects { list-style: none; margin: 0; padding: 0; }
ol.projects > li { padding: 1.7rem 0; border-top: 1px solid var(--divider); }
ol.projects > li:first-child { border-top: 0; padding-top: 0.4rem; }

.project-title { display: flex; align-items: baseline; gap: 0.8rem; flex-wrap: wrap; margin: 0 0 0.45rem; }
.project-title h3 { font-size: 1.42rem; line-height: 1.2; margin: 0; }
.project-title h3 a { color: var(--ink); text-decoration: none; }
.project-title h3 a:hover { color: var(--accent-deep); text-decoration: underline; text-underline-offset: 0.16em; }
.project-title h1 { font-size: clamp(2.2rem, 5vw, 2.9rem); margin: 0; }
.project-title .year { font-size: 0.9rem; color: var(--muted); }

.status {
  font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--accent-deep);
  background: var(--tint);
  border: 1px solid color-mix(in srgb, var(--accent-deep) 22%, transparent);
  padding: 0.22rem 0.55rem;
  border-radius: 3px;
}
.status.development {
  color: var(--amber-ink);
  background: var(--amber-bg);
  border-color: color-mix(in srgb, var(--amber-ink) 30%, transparent);
}

.shot { margin: 0 0 2.6rem; }
.shot img {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid var(--divider);
  border-radius: 14px;
}

.tagline { color: var(--muted); margin: 0 0 0.9rem; max-width: 56ch; }

.stack-list { display: flex; flex-wrap: wrap; gap: 0.45rem; list-style: none; padding: 0; margin: 0 0 0.9rem; }
.stack-list li {
  font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  font-size: 0.7rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--muted);
  background: var(--tint);
  border: 1px solid color-mix(in srgb, var(--muted) 20%, transparent);
  padding: 0.22rem 0.55rem;
  border-radius: 3px;
}

.links { display: flex; gap: 1.2rem; flex-wrap: wrap; font-size: 0.92rem; }

.notfound-links { list-style: none; padding: 0; margin: 0; }
.notfound-links li { margin: 0 0 0.3rem; }
.notfound-links a { display: inline-block; padding: 0.35rem 0; }

.skip {
  position: absolute;
  left: -100vw;
  top: 0;
  z-index: 10;
  background: var(--accent);
  color: var(--paper);
  padding: 0.6rem 1.1rem;
  border-radius: 0 0 10px 0;
  text-decoration: none;
}
.skip:focus-visible { left: 0; }

.pn {
  display: flex;
  justify-content: space-between;
  gap: 1.2rem;
  margin-top: 2.4rem;
  padding-top: 1.6rem;
  border-top: 1px solid var(--divider);
  font-size: 0.92rem;
}
.pn a { text-decoration: none; }
.pn a:hover { text-decoration: underline; text-underline-offset: 0.18em; }
.pn span { min-width: 6rem; }

.prose p { margin: 0 0 1.15rem; max-width: var(--measure); }
.prose p:last-child { margin-bottom: 0; }

.about-panel {
  background: var(--tint);
  border-radius: 14px;
  padding: 1.8rem 2rem;
}
.about-panel p { margin: 0 0 1rem; max-width: 54ch; }
.about-panel p:last-child { margin-bottom: 0; }
.about-panel a { color: var(--accent-deep); }

footer {
  padding: 2.4rem 0 3.4rem;
  border-top: 1px solid var(--divider);
  font-size: 0.88rem;
  color: var(--muted);
}
footer .row { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }

@media (max-width: 34rem) {
  body { font-size: 16px; }
  header.masthead { padding: 3.4rem 0 2.4rem; }
  .project-title h3 { font-size: 1.28rem; }
  .about-panel { padding: 1.4rem 1.3rem; }
  nav.top .links { margin-left: auto; }
}

@media (prefers-color-scheme: dark) {
  :root {
    --paper: #10171a;
    --ink: #e9eeec;
    --muted: #9fb2b8;
    --accent: #2eb089;
    --accent-deep: #7cd3b6;
    --tint: #1a2529;
    --divider: #26343a;
    --amber-bg: #2b2414;
    --amber-ink: #e0b263;
  }
  a { text-decoration-color: rgba(46, 176, 137, 0.35); }
}

@media print {
  :root {
    color-scheme: light;
    --paper: #fff;
    --ink: #000;
    --muted: #404040;
    --accent: #000;
    --accent-deep: #000;
    --tint: #fff;
    --divider: #bbb;
    --amber-bg: #fff;
    --amber-ink: #000;
  }
  .wrap { max-width: none; padding: 0; }
  nav.top, .skip { display: none; }
  body { font-size: 11pt; }
  a { color: #000; }
  a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 9pt; word-break: break-all; }
  h1, h2, h3 { break-after: avoid; }
  li, .about-panel, .shot { break-inside: avoid; }
}
`.trim();
