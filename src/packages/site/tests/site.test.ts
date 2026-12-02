/**
 * Behavioral tests for the site package, exercised through the entry points.
 */
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { inflateSync } from "node:zlib";
import {
  CONTENT_SECURITY_POLICY,
  FAVICON,
  FONT_FILES,
  HEADERS,
  JSON_LD,
  OG_CARDS,
  OG_IMAGE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  ROBOTS,
  SITEMAP,
  SITE_URL,
  STYLES,
  renderAbout,
  renderIndex,
  renderNotFound,
  renderProject,
  renderThanks,
} from "../index.ts";
import { PROFILE, PROJECTS, type Project } from "../../projects/index.ts";

describe("rendering", () => {
  it("lists every project on the index page", () => {
    const html = renderIndex();
    for (const project of PROJECTS) {
      expect(html).toContain(`<a href="/projects/${project.slug}">${project.name}</a>`);
    }
  });

  it("keeps the nav in the same column as the content", () => {
    const html = renderIndex();
    expect(html).toMatch(/<nav class="top"[^>]*>\s*<div class="wrap bar">/);
  });

  it("renders a project page with its content and links", () => {
    const project = PROJECTS[0]!;
    const html = renderProject(project);
    expect(html).toContain(`<h1>${project.name}</h1>`);
    expect(html).toContain(`<p class="lede">${project.tagline}</p>`);
    for (const s of project.stack) expect(html).toContain(`>${s}</li>`);
    for (const link of project.links) expect(html).toContain(`href="${link.href}"`);
  });

  it("links neighbouring projects, with no link past the ends", () => {
    const first = renderProject(PROJECTS[0]!);
    expect(first).toContain(`href="/projects/${PROJECTS[1]!.slug}">`);
    expect(first).not.toContain("&larr;");

    const last = renderProject(PROJECTS[PROJECTS.length - 1]!);
    expect(last).toContain(`href="/projects/${PROJECTS[PROJECTS.length - 2]!.slug}">`);
    expect(last).not.toContain("&rarr;");
  });

  it("renders a project that is not in the list without any neighbours", () => {
    const unlisted: Project = { ...PROJECTS[0]!, slug: "unlisted" };
    const html = renderProject(unlisted);
    expect(html).toContain("/projects/unlisted");
    expect(html).not.toContain("&larr;");
    expect(html).not.toContain("&rarr;");
  });

  it("escapes hostile project data instead of rendering it", () => {
    const hostile: Project = { ...PROJECTS[0]!, name: "<script>alert(1)</script>" };
    const html = renderProject(hostile);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("escapes hostile copy inside attribute values, so quotes cannot break out", () => {
    const hostile: Project = {
      ...PROJECTS[0]!,
      tagline: '" onmouseover="alert(1)',
      links: [{ label: '" onclick="alert(1)', href: 'https://example.com/" onmouseover="alert(1)' }],
    };
    const html = renderProject(hostile);
    expect(html).not.toContain('onmouseover="alert');
    expect(html).not.toContain('onclick="alert');
    expect(html).toContain('&quot; onmouseover=&quot;alert(1)');
  });

  it("renders a project's screenshot with the size and alt text it declares", () => {
    const withShot = PROJECTS.find((p) => p.shot !== undefined);
    expect(withShot).toBeDefined();
    const shot = withShot!.shot!;
    const html = renderProject(withShot!);
    expect(html).toContain(`src="/${shot.route}"`);
    expect(html).toContain(`alt="${shot.alt}"`);
    expect(html).toContain(`width="${shot.width}"`);
    expect(html).toContain(`height="${shot.height}"`);
    expect(html).toContain(`<link rel="preload" href="/${shot.route}" as="image">`);
  });

  it("leaves a project without a screenshot alone", () => {
    const withoutShot = PROJECTS.find((p) => p.shot === undefined);
    expect(withoutShot).toBeDefined();
    expect(renderProject(withoutShot!)).not.toContain("<figure");
  });

  it("gives the 404 page no canonical URL or share tags", () => {
    const html = renderNotFound();
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain("og:url");
    expect(html).toContain("Nothing here.");
  });

  it("keeps the 404 out of the index and lists the pages that exist", () => {
    const html = renderNotFound();
    expect(html).toContain('<meta name="robots" content="noindex">');
    for (const project of PROJECTS) {
      expect(html).toContain(`<a href="/projects/${project.slug}">${project.name}</a>`);
    }
  });

  it("emits the JSON-LD identity on the index page", () => {
    expect(renderIndex()).toContain('type="application/ld+json"');
  });

  it("keeps the favicon as a real svg", () => {
    expect(FAVICON).toContain("<svg");
  });

  it("shows a way to write only when the profile publishes an address", () => {
    expect(renderIndex()).not.toContain("mailto:");
    PROFILE.email = "nathan@example.com";
    try {
      const html = renderIndex();
      expect(html).toContain('<a href="mailto:nathan@example.com">Email</a>');
      expect(html).toContain("mailto:nathan@example.com");
    } finally {
      delete PROFILE.email;
    }
  });

  it("balances the tags in every page", () => {
    const pages = [
      renderIndex(),
      renderAbout(),
      renderThanks(),
      renderProject(PROJECTS[0]!),
      renderNotFound(),
    ];
    const tags = [
      "html",
      "head",
      "body",
      "main",
      "nav",
      "header",
      "footer",
      "form",
      "label",
      "textarea",
      "button",
      "section",
      "div",
      "ul",
      "ol",
      "li",
      "p",
      "a",
      "span",
      "h1",
      "h2",
      "h3",
    ];
    for (const html of pages) {
      for (const tag of tags) {
        const open = (html.match(new RegExp(`<${tag}(?=[\\s>])`, "g")) ?? []).length;
        const close = (html.match(new RegExp(`</${tag}>`, "g")) ?? []).length;
        expect(open, `unbalanced <${tag}>`).toBe(close);
      }
    }
  });
});

describe("seo artifacts", () => {
  it("builds a sitemap covering every page", () => {
    expect(SITEMAP).toContain(`<loc>${SITE_URL}/</loc>`);
    expect(SITEMAP).toContain(`<loc>${SITE_URL}/about</loc>`);
    for (const project of PROJECTS) {
      expect(SITEMAP).toContain(`<loc>${SITE_URL}/projects/${project.slug}</loc>`);
    }
  });

  it("leaves the noindex pages out of the sitemap", () => {
    expect(SITEMAP).not.toContain("/thanks");
    expect(SITEMAP).not.toContain("404");
  });

  it("points robots.txt at the sitemap", () => {
    expect(ROBOTS).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  it("describes the person, the site and the work in structured data", () => {
    const html = renderIndex();
    const script = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]!;
    const graph = (JSON.parse(script) as { "@graph": { "@type": string }[] })["@graph"];
    expect(graph.map((node) => node["@type"])).toEqual(["Person", "WebSite", "ItemList"]);
    expect(script).toContain(`${SITE_URL}/projects/${PROJECTS[0]!.slug}`);
  });
});

describe("og image", () => {
  const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47];

  /** The inflated scanlines: filter byte + WIDTH*3 RGB bytes per row. */
  const scanlines = (png: Uint8Array = OG_IMAGE): Uint8Array => {
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
    const idat: Uint8Array[] = [];
    let offset = 8;
    while (offset < png.length) {
      const length = view.getUint32(offset);
      const type = new TextDecoder().decode(png.subarray(offset + 4, offset + 8));
      if (type === "IDAT") idat.push(png.subarray(offset + 8, offset + 8 + length));
      offset += 12 + length;
    }
    return inflateSync(Buffer.concat(idat.map((part) => Buffer.from(part))));
  };

  const channel = (raw: Uint8Array, x: number, y: number, delta: number): number =>
    raw[y * (1 + OG_IMAGE_WIDTH * 3) + 1 + x * 3 + delta]!;

  it("is a PNG with the declared dimensions", () => {
    expect([...OG_IMAGE.slice(0, 4)]).toEqual(PNG_MAGIC);
    const view = new DataView(OG_IMAGE.buffer, OG_IMAGE.byteOffset, OG_IMAGE.byteLength);
    expect(view.getUint32(16)).toBe(OG_IMAGE_WIDTH);
    expect(view.getUint32(20)).toBe(OG_IMAGE_HEIGHT);
  });

  it("decodes to full-frame pixels", () => {
    expect(scanlines().length).toBe(OG_IMAGE_HEIGHT * (1 + OG_IMAGE_WIDTH * 3));
  });

  it("paints the card: dark canvas, accent badge, drawn name and tagline", () => {
    const raw = scanlines();
    // Background corner.
    expect([channel(raw, 4, 4, 0), channel(raw, 4, 4, 1), channel(raw, 4, 4, 2)]).toEqual([16, 23, 26]);
    // Accent badge fill, clear of the glyph inside it.
    expect([channel(raw, 216, 132, 0), channel(raw, 216, 132, 1), channel(raw, 216, 132, 2)]).toEqual([15, 157, 120]);
    // The name band is densely inked: text was actually drawn.
    let ink = 0;
    for (let y = 300; y < 370; y++) {
      for (let x = 96; x < 990; x++) {
        if (channel(raw, x, y, 0) === 242 && channel(raw, x, y, 1) === 245 && channel(raw, x, y, 2) === 242) ink++;
      }
    }
    expect(ink).toBeGreaterThan(2000);
  });

  it("keeps the drawn text inside the card margins", () => {
    const raw = scanlines();
    const isText = (x: number, y: number): boolean => {
      const [r, g, b] = [channel(raw, x, y, 0), channel(raw, x, y, 1), channel(raw, x, y, 2)];
      return !(r === 16 && g === 23 && b === 26);
    };
    let left = OG_IMAGE_WIDTH;
    let right = 0;
    for (let y = 280; y < 460; y++) {
      for (let x = 0; x < OG_IMAGE_WIDTH; x++) {
        if (!isText(x, y)) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
    }
    expect(left).toBeGreaterThanOrEqual(96);
    expect(right).toBeLessThan(OG_IMAGE_WIDTH - 96);
  });
});

describe("badges", () => {
  it("draws the badges as pills with centred text", () => {
    expect(STYLES).toMatch(/\.status,\s*\.stack-list li \{[^}]*border-radius: 9999px;/);
    expect(STYLES).toMatch(/\.status,\s*\.stack-list li \{[^}]*align-items: center;/);
    expect(STYLES).toMatch(/\.status,\s*\.stack-list li \{[^}]*line-height: 1;/);
  });

  it("keeps the project card rules off the badges inside the card", () => {
    expect(STYLES).toContain("ol.projects > li");
    expect(STYLES).not.toMatch(/ol\.projects li/);
  });
});

describe("self-hosted font", () => {
  it("asks no third party for the display font", () => {
    const html = renderIndex();
    expect(html).not.toContain("fonts.googleapis.com");
    expect(html).not.toContain("fonts.gstatic.com");
    expect(html).toContain('<link rel="preload" href="/fonts/fraunces-latin.woff2"');
    expect(STYLES).toContain('src: url("/fonts/fraunces-latin.woff2") format("woff2")');
  });

  it("serves every font the stylesheet asks for", () => {
    const served = new Set(FONT_FILES.map((font) => `/${font.route}`));
    const asked = [...STYLES.matchAll(/url\("(\/fonts\/[^"]+)"\)/g)].map((match) => match[1]!);
    expect(asked.length).toBeGreaterThan(0);
    for (const url of asked) expect(served).toContain(url);
  });

  it("ships the font as a real woff2 file", () => {
    const font = FONT_FILES[0]!;
    expect(new TextDecoder().decode(font.bytes.slice(0, 4))).toBe("wOF2");
  });

  it("keeps the display font small enough to sit on the critical path", () => {
    const font = FONT_FILES.find((file) => file.route.endsWith(".woff2"))!;
    expect(font.bytes.byteLength).toBeLessThan(40_000);
  });

  it("keeps a metric-matched fallback so the swap does not move the text", () => {
    const stacks = [...STYLES.matchAll(/font-family: ([^;]+);/g)].map((match) => match[1]!);
    const display = stacks.filter((stack) => stack.includes('"Fraunces"') && stack.includes(","));
    expect(display.length).toBeGreaterThan(0);
    for (const stack of display) expect(stack).toContain('"Fraunces Fallback"');
    // 106% is the measured width match against the site's own display text.
    expect(STYLES).toContain("size-adjust: 106%");
    expect(STYLES).toContain("ascent-override: 97.8%");
  });
});

describe("security headers", () => {
  it("caches the static images and fonts the same way", () => {
    for (const route of ["/fonts/*", "/og/*", "/shots/*"]) {
      const section = HEADERS.split("\n\n").find((block) => block.startsWith(route));
      expect(section, `no cache block for ${route}`).toBeDefined();
      expect(section).toContain("Cache-Control: public, max-age=604800");
    }
  });

  it("allows the inline JSON-LD by hash rather than unsafe-inline", () => {
    const html = renderIndex();
    const script = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]!;
    const hash = createHash("sha256").update(script, "utf8").digest("base64");
    expect(CONTENT_SECURITY_POLICY).toContain(`'sha256-${hash}'`);
    expect(CONTENT_SECURITY_POLICY).not.toContain("unsafe-inline");
  });

  it("carries no raw `<` in the JSON-LD, so a copy edit cannot break the script out", () => {
    expect(JSON_LD).not.toContain("<");
    expect(() => JSON.parse(JSON_LD)).not.toThrow();
  });

  it("keeps every allowed source on the site's own origin", () => {
    expect(CONTENT_SECURITY_POLICY).not.toContain("fonts.googleapis.com");
    expect(CONTENT_SECURITY_POLICY).not.toContain("fonts.gstatic.com");
    expect(CONTENT_SECURITY_POLICY).toContain("default-src 'self'");
  });

  it("ships the policy, the font cache and HSTS in the headers file", () => {
    expect(HEADERS).toContain(CONTENT_SECURITY_POLICY);
    expect(HEADERS).toContain("Strict-Transport-Security:");
    expect(HEADERS).toContain("/fonts/*");
    expect(HEADERS).not.toContain("fonts.googleapis.com");
  });
});

describe("project preview cards", () => {
  const decode = (png: Uint8Array): Uint8Array => {
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
    const idat: Uint8Array[] = [];
    let offset = 8;
    while (offset < png.length) {
      const length = view.getUint32(offset);
      const type = new TextDecoder().decode(png.subarray(offset + 4, offset + 8));
      if (type === "IDAT") idat.push(png.subarray(offset + 8, offset + 8 + length));
      offset += 12 + length;
    }
    return inflateSync(Buffer.concat(idat.map((part) => Buffer.from(part))));
  };

  /** The lit pixels of one band: every pixel that is not the background. */
  const lit = (raw: Uint8Array, from: number, to: number): number[] => {
    const pixels: number[] = [];
    for (let y = from; y < to; y++) {
      for (let x = 0; x < OG_IMAGE_WIDTH; x++) {
        const row = y * (1 + OG_IMAGE_WIDTH * 3);
        const [r, g, b] = [raw[row + 1 + x * 3]!, raw[row + 2 + x * 3]!, raw[row + 3 + x * 3]!];
        if (r !== 16 || g !== 23 || b !== 26) pixels.push(x);
      }
    }
    return pixels;
  };

  it("gives every project a card of its own", () => {
    expect(OG_CARDS).toHaveLength(PROJECTS.length + 1);
    for (const project of PROJECTS) {
      const card = OG_CARDS.find((entry) => entry.slug === project.slug)!;
      expect(card.route).toBe(`og/${project.slug}.png`);
      expect(card.alt).toBe(`${project.name} — ${project.tagline}.`);
    }
  });

  it("draws each project card with a title and a tagline inside the margins", () => {
    for (const project of PROJECTS) {
      const card = OG_CARDS.find((entry) => entry.slug === project.slug)!;
      const raw = decode(card.bytes);
      const title = lit(raw, 280, 380);
      const tagline = lit(raw, 390, 495);
      expect(title.length).toBeGreaterThan(200);
      expect(tagline.length).toBeGreaterThan(100);
      expect(Math.min(...title)).toBeGreaterThanOrEqual(96);
      expect(Math.max(...title)).toBeLessThan(OG_IMAGE_WIDTH - 96);
      expect(Math.max(...tagline)).toBeLessThan(OG_IMAGE_WIDTH - 96);
    }
  });

  it("points a shared project link at that project's card", () => {
    const project = PROJECTS[0]!;
    const html = renderProject(project);
    expect(html).toContain(`<meta property="og:image" content="${SITE_URL}/og/${project.slug}.png">`);
    expect(html).toContain(`<meta property="og:image:alt" content="${project.name} — ${project.tagline}.">`);
  });

  it("points the index page at the site card", () => {
    expect(renderIndex()).toContain(`<meta property="og:image" content="${SITE_URL}/og.png">`);
  });
});

describe("the about page", () => {
  it("states the age on the first screen of the index", () => {
    expect(renderIndex()).toContain(`<p class="lede">I am ${PROFILE.about.age}.`);
  });

  it("counts the projects in the description instead of hardcoding a number", () => {
    const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
    const expected = words[PROJECTS.length] ?? String(PROJECTS.length);
    expect(renderAbout()).toContain(`${expected} things that run in a browser`);
  });

  it("tells the reader who the author is and what they are after", () => {
    const html = renderAbout();
    expect(html).toContain("<h1>About</h1>");
    expect(html).toContain(`I am ${PROFILE.about.age}, I live in ${PROFILE.about.place}`);
    expect(html).toContain("TypeScript everywhere, Cloudflare for anything that has to run");
    expect(html).toContain("working on real code with someone who ships");
    expect(html).toContain("I am working on a Star Wars game for the browser");
  });

  it("posts the form to the Formspree endpoint and hides the bot trap", () => {
    const html = renderAbout();
    expect(html).toContain(
      `<form class="contact" action="${PROFILE.about.contact.endpoint}" method="POST">`,
    );
    expect(html).toContain('name="_gotcha"');
    expect(html).toContain(`name="_next" value="${SITE_URL}/thanks"`);
  });

  it("keeps the author's address off the page", () => {
    const html = renderAbout();
    expect(html).not.toContain("mailto:");
    expect(html).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });

  it("is one click from the index, the nav and the 404", () => {
    expect(renderIndex()).toContain('<a href="/about">More about me</a>');
    expect(renderIndex()).toContain('<a href="/about#contact">Send me a message</a>');
    expect(renderIndex()).toContain('<a href="/about">About</a>');
    expect(renderNotFound()).toContain('<a href="/about">about page</a>');
  });

  it("answers a sent message with a page of its own", () => {
    const html = renderThanks();
    expect(html).toContain("<h1>Sent.</h1>");
    expect(html).toContain('<meta name="robots" content="noindex">');
  });

  it("lets the form post to Formspree and nowhere else", () => {
    expect(CONTENT_SECURITY_POLICY).toContain("form-action 'self' https://formspree.io");
  });

  it("lists the about page in the sitemap and leaves the thank-you page out", () => {
    expect(SITEMAP).toContain(`${SITE_URL}/about`);
    expect(SITEMAP).not.toContain("/thanks");
  });

  it("tells a search engine who the author is", () => {
    expect(JSON_LD).toContain(`I am ${PROFILE.about.age}`);
  });
});
