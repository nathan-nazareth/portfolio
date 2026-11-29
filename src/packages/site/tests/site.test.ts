/**
 * Behavioral tests for the site package, exercised through the entry points.
 */
import { describe, expect, it } from "vitest";
import { inflateSync } from "node:zlib";
import {
  FAVICON,
  OG_IMAGE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  ROBOTS,
  SITEMAP,
  SITE_URL,
  renderIndex,
  renderNotFound,
  renderProject,
} from "../index.ts";
import { PROJECTS, type Project } from "../../projects/index.ts";

describe("rendering", () => {
  it("lists every project on the index page", () => {
    const html = renderIndex();
    for (const project of PROJECTS) {
      expect(html).toContain(`<a href="/projects/${project.slug}">${project.name}</a>`);
    }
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

  it("escapes hostile project data instead of rendering it", () => {
    const hostile: Project = { ...PROJECTS[0]!, name: "<script>alert(1)</script>" };
    const html = renderProject(hostile);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("gives the 404 page no canonical URL or search-engine tags", () => {
    const html = renderNotFound();
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain("og:url");
    expect(html).toContain("Nothing here.");
  });

  it("emits the JSON-LD identity on the index page", () => {
    expect(renderIndex()).toContain('type="application/ld+json"');
  });

  it("keeps the favicon as a real svg", () => {
    expect(FAVICON).toContain("<svg");
  });
});

describe("seo artifacts", () => {
  it("builds a sitemap covering every page", () => {
    expect(SITEMAP).toContain(`<loc>${SITE_URL}/</loc>`);
    for (const project of PROJECTS) {
      expect(SITEMAP).toContain(`<loc>${SITE_URL}/projects/${project.slug}</loc>`);
    }
  });

  it("points robots.txt at the sitemap", () => {
    expect(ROBOTS).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });
});

describe("og image", () => {
  const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47];

  /** The inflated scanlines: filter byte + WIDTH*3 RGB bytes per row. */
  const scanlines = (): Uint8Array => {
    const view = new DataView(OG_IMAGE.buffer, OG_IMAGE.byteOffset, OG_IMAGE.byteLength);
    const idat: Uint8Array[] = [];
    let offset = 8;
    while (offset < OG_IMAGE.length) {
      const length = view.getUint32(offset);
      const type = new TextDecoder().decode(OG_IMAGE.subarray(offset + 4, offset + 8));
      if (type === "IDAT") idat.push(OG_IMAGE.subarray(offset + 8, offset + 8 + length));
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
});
