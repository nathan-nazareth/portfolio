/**
 * The Open Graph preview card, rendered to PNG bytes with no image
 * dependencies: raw pixels, a 5x7 bitmap font, and node:zlib for the IDAT.
 *
 * Private: consumers get `OG_CARDS` through the package entry point.
 */
import { deflateSync } from "node:zlib";
import { PROJECTS, PROFILE } from "../../projects/index.ts";
import { GLYPHS, assertRenderable, fitScale, textWidth } from "./glyphs.ts";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT = "Nathan Nazareth — games, tools and the plumbing in between.";

type RGB = readonly [number, number, number];

const rgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const BG = rgb("#10171a");
const INK = rgb("#f2f5f2");
const MUTED = rgb("#9fb2b8");
const ACCENT = rgb("#0f9d78");
const PAPER = rgb("#f9faf7");

const MARGIN = 96;
const TITLE_TOP = 300;
const SUBTITLE_TOP = 400;
const SUBTITLE_GAP = 28;

/** Typographic characters the bitmap font spells with the glyphs it has. */
const CARD_TEXT: Record<string, string> = {
  "—": "-",
  "–": "-",
  "·": ".",
  "…": "...",
};

const toCardText = (text: string): string =>
  [...text].map((ch) => CARD_TEXT[ch] ?? ch).join("");

/** Splits the text into lines that fit the card width at the given scale. */
const wrap = (text: string, scale: number, maxWidth: number): string[] => {
  const charLimit = Math.max(1, Math.floor((maxWidth + scale) / (6 * scale)));
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ").flatMap((word) =>
    Array.from({ length: Math.ceil(word.length / charLimit) }, (_, i) =>
      word.slice(i * charLimit, (i + 1) * charLimit),
    ),
  )) {
    const candidate = line === "" ? word : `${line} ${word}`;
    if (line === "" || textWidth(candidate, scale) <= maxWidth) line = candidate;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== "") lines.push(line);
  return lines;
};

const CRC_TABLE = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

const crc32 = (bytes: Uint8Array): number => {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type: string, data: Uint8Array): Uint8Array => {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
};

const encodePng = (pixels: Uint8Array): Uint8Array => {
  const WIDTH = OG_IMAGE_WIDTH;
  const HEIGHT = OG_IMAGE_HEIGHT;

  const ihdr = new Uint8Array(13);
  new DataView(ihdr.buffer).setUint32(0, WIDTH);
  new DataView(ihdr.buffer).setUint32(4, HEIGHT);
  ihdr.set([8, 2, 0, 0, 0], 8);

  const raw = new Uint8Array(HEIGHT * (1 + WIDTH * 3));
  for (let y = 0; y < HEIGHT; y++) {
    const row = y * (1 + WIDTH * 3);
    raw[row] = 0;
    raw.set(pixels.subarray(y * WIDTH * 3, (y + 1) * WIDTH * 3), row + 1);
  }

  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", new Uint8Array(deflateSync(raw))),
    chunk("IEND", new Uint8Array(0)),
  ];
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
};

/** Paints one preview card and returns the PNG bytes. */
const renderOgCard = (title: string, subtitle: string): Uint8Array => {
  const WIDTH = OG_IMAGE_WIDTH;
  const HEIGHT = OG_IMAGE_HEIGHT;
  const pixels = new Uint8Array(WIDTH * HEIGHT * 3);

  const set = (x: number, y: number, c: RGB): void => {
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return;
    const i = (y * WIDTH + x) * 3;
    pixels[i] = c[0];
    pixels[i + 1] = c[1];
    pixels[i + 2] = c[2];
  };

  const fill = (x0: number, y0: number, w: number, h: number, c: RGB): void => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, c);
  };

  const roundRect = (x0: number, y0: number, w: number, h: number, r: number, c: RGB): void => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = Math.min(x, w - 1 - x);
        const dy = Math.min(y, h - 1 - y);
        if (dx < r && dy < r) {
          const ox = r - dx;
          const oy = r - dy;
          if (ox * ox + oy * oy > r * r) continue;
        }
        set(x0 + x, y0 + y, c);
      }
    }
  };

  const thickLine = (x0: number, y0: number, x1: number, y1: number, t: number, c: RGB): void => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      for (let dy = 0; dy < t; dy++) for (let dx = 0; dx < t; dx++) set(x + dx, y + dy, c);
    }
  };

  const drawText = (text: string, x0: number, y0: number, scale: number, c: RGB): void => {
    let x = x0;
    for (const ch of text) {
      const rows = GLYPHS[ch];
      if (!rows) throw new Error(`og image: no glyph for "${ch}"`);
      for (let r = 0; r < 7; r++) {
        for (let col = 0; col < 5; col++) {
          if (rows[r]! & (1 << (4 - col))) fill(x + col * scale, y0 + r * scale, scale, scale, c);
        }
      }
      x += 6 * scale;
    }
  };

  const head = toCardText(title).toUpperCase();
  const sub = toCardText(subtitle).toUpperCase();
  assertRenderable("title", head);
  assertRenderable("subtitle", sub);

  const available = WIDTH - MARGIN * 2;
  const titleScale = fitScale(head, WIDTH, MARGIN, 10, 4);
  const subtitleScale = wrap(sub, 4, available).length <= 2 ? 4 : 3;
  const subtitleLines = wrap(sub, subtitleScale, available);
  if (subtitleLines.length > 2) {
    throw new Error(`og image: subtitle "${subtitle}" does not fit the card`);
  }

  fill(0, 0, WIDTH, HEIGHT, BG);
  roundRect(96, 120, 128, 128, 28, ACCENT);
  thickLine(132, 156, 132, 212, 5, PAPER);
  thickLine(134, 156, 186, 212, 5, PAPER);
  thickLine(184, 212, 184, 156, 5, PAPER);
  drawText(head, MARGIN, TITLE_TOP, titleScale, INK);
  subtitleLines.forEach((line, index) => {
    drawText(line, MARGIN, SUBTITLE_TOP + index * (7 * subtitleScale + SUBTITLE_GAP), subtitleScale, MUTED);
  });
  fill(96, 500, 160, 6, ACCENT);

  return encodePng(pixels);
};

export interface OgCard {
  /** The project slug, empty for the card that stands for the whole site. */
  readonly slug: string;
  /** The path the card is served from, relative to the site root. */
  readonly route: string;
  readonly alt: string;
  readonly bytes: Uint8Array;
}

export const OG_IMAGE: Uint8Array = renderOgCard(PROFILE.name, PROFILE.tagline);

export const OG_CARDS: readonly OgCard[] = [
  { slug: "", route: "og.png", alt: OG_IMAGE_ALT, bytes: OG_IMAGE },
  ...PROJECTS.map((project) => ({
    slug: project.slug,
    route: `og/${project.slug}.png`,
    alt: `${project.name} — ${project.tagline}.`,
    bytes: renderOgCard(project.name, project.tagline),
  })),
];

/** The card for a project, or the site card when the slug is unknown. */
export const ogCard = (slug: string): OgCard =>
  OG_CARDS.find((card) => card.slug === slug) ?? OG_CARDS[0]!;
