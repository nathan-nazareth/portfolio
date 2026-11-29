/**
 * The Open Graph preview card, rendered to PNG bytes with no image
 * dependencies: raw pixels, a 5x7 bitmap font, and node:zlib for the IDAT.
 *
 * Private: consumers get `OG_IMAGE` through the package entry point.
 */
import { deflateSync } from "node:zlib";
import { PROFILE } from "../../projects/index.ts";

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

/** 5x7 uppercase bitmap font, one 5-bit row mask per scanline. */
const GLYPHS: Record<string, readonly number[]> = {
  A: [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  B: [0b11110, 0b10001, 0b11110, 0b10001, 0b10001, 0b10001, 0b11110],
  C: [0b01111, 0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b01111],
  D: [0b11110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b11110],
  E: [0b11111, 0b10000, 0b11110, 0b10000, 0b10000, 0b10000, 0b11111],
  F: [0b11111, 0b10000, 0b11110, 0b10000, 0b10000, 0b10000, 0b10000],
  G: [0b01111, 0b10000, 0b10000, 0b10111, 0b10001, 0b10001, 0b01110],
  H: [0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001, 0b10001],
  I: [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b11111],
  J: [0b00111, 0b00010, 0b00010, 0b00010, 0b00010, 0b10010, 0b01100],
  K: [0b10001, 0b10010, 0b11100, 0b10010, 0b10001, 0b10001, 0b10001],
  L: [0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b11111],
  M: [0b10001, 0b11011, 0b10101, 0b10101, 0b10001, 0b10001, 0b10001],
  N: [0b10001, 0b11001, 0b10101, 0b10011, 0b10001, 0b10001, 0b10001],
  O: [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  P: [0b11110, 0b10001, 0b11110, 0b10000, 0b10000, 0b10000, 0b10000],
  Q: [0b01110, 0b10001, 0b10001, 0b10001, 0b10101, 0b10010, 0b01101],
  R: [0b11110, 0b10001, 0b11110, 0b10010, 0b10001, 0b10001, 0b10001],
  S: [0b01111, 0b10000, 0b01110, 0b00001, 0b00001, 0b00001, 0b11110],
  T: [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  U: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  V: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01010, 0b00100],
  W: [0b10001, 0b10001, 0b10001, 0b10101, 0b10101, 0b11011, 0b10001],
  X: [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001],
  Y: [0b10001, 0b10001, 0b01010, 0b00100, 0b00100, 0b00100, 0b00100],
  Z: [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b10000, 0b11111],
  ",": [0b00000, 0b00000, 0b00000, 0b00000, 0b00110, 0b00100, 0b01000],
  ".": [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00110, 0b00110],
  " ": [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000],
};

const WIDTH = OG_IMAGE_WIDTH;
const HEIGHT = OG_IMAGE_HEIGHT;
const pixels = new Uint8Array(WIDTH * HEIGHT * 3);

const set = (x: number, y: number, c: RGB): void => {
  const i = (y * WIDTH + x) * 3;
  pixels[i] = c[0];
  pixels[i + 1] = c[1];
  pixels[i + 2] = c[2];
};

const fill = (x0: number, y0: number, w: number, h: number, c: RGB): void => {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) set(x, y, c);
  }
};

/** Filled rounded rectangle via the rounded-box signed distance. */
const roundRect = (x0: number, y0: number, w: number, h: number, r: number, c: RGB): void => {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      const qx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0);
      const qy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (qx * qx + qy * qy <= r * r) set(x, y, c);
    }
  }
};

/** Line with round caps, painted by distance to the segment. */
const thickLine = (x1: number, y1: number, x2: number, y2: number, rad: number, c: RGB): void => {
  const minX = Math.floor(Math.min(x1, x2) - rad);
  const maxX = Math.ceil(Math.max(x1, x2) + rad);
  const minY = Math.floor(Math.min(y1, y2) - rad);
  const maxY = Math.ceil(Math.max(y1, y2) + rad);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lenSq));
      const px = x1 + t * dx - x;
      const py = y1 + t * dy - y;
      if (px * px + py * py <= rad * rad) set(x, y, c);
    }
  }
};

const drawText = (text: string, x0: number, y0: number, scale: number, c: RGB): void => {
  let x = x0;
  for (const ch of text) {
    const rows = GLYPHS[ch] ?? GLYPHS[" "]!;
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (rows[r]! & (1 << (4 - col))) fill(x + col * scale, y0 + r * scale, scale, scale, c);
      }
    }
    x += 6 * scale;
  }
};

fill(0, 0, WIDTH, HEIGHT, BG);
roundRect(96, 120, 128, 128, 28, ACCENT);
thickLine(128, 212, 160, 148, 5, PAPER);
thickLine(160, 148, 192, 212, 5, PAPER);
thickLine(146, 196, 178, 196, 5, PAPER);
drawText(PROFILE.name.toUpperCase(), 96, 300, 10, INK);
drawText(PROFILE.tagline.toUpperCase(), 96, 412, 4, MUTED);
fill(96, 500, 160, 6, ACCENT);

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

const signature = Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);

export const OG_IMAGE: Uint8Array = Uint8Array.from([
  ...signature,
  ...chunk("IHDR", ihdr),
  ...chunk("IDAT", deflateSync(raw)),
  ...chunk("IEND", new Uint8Array(0)),
]);
