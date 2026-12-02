/**
 * The bitmap font the og card is drawn with.
 *
 * Five columns by seven rows per glyph, one bit per pixel. The set covers
 * what the card prints today; anything else fails the build instead of
 * silently drawing a blank.
 */
export const GLYPHS: Record<string, readonly number[]> = {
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
  "!": [0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00000, 0b00100],
  "-": [0b00000, 0b00000, 0b00000, 0b11111, 0b00000, 0b00000, 0b00000],
  ":": [0b00000, 0b00110, 0b00110, 0b00000, 0b00110, 0b00110, 0b00000],
  " ": [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000],
};

// A glyph with the wrong shape would draw blank or garbage pixels, so the
// table itself is checked the way the copy is.
for (const [ch, rows] of Object.entries(GLYPHS)) {
  if (rows.length !== 7 || rows.some((row) => row < 0 || row > 0b11111)) {
    throw new Error(`glyphs: glyph "${ch}" is not a 5x7 bitmap`);
  }
}

/** The characters in the text this font cannot draw. */
export const missingGlyphs = (text: string): string[] => [
  ...new Set([...text].filter((ch) => !(ch in GLYPHS))),
];

/** The drawn width of the text, in pixels, at the given scale. */
export const textWidth = (text: string, scale: number): number => (text.length * 6 - 1) * scale;

/** Throws when the font cannot draw every character of the text. */
export const assertRenderable = (label: string, text: string): void => {
  const missing = missingGlyphs(text);
  if (missing.length > 0) throw new Error(`og image: ${label} has no glyph for ${missing.join(" ")}`);
};

/**
 * The largest scale at which the text still fits the card.
 *
 * Never drops below the minimum, and throws when even that overflows.
 */
export const fitScale = (
  text: string,
  cardWidth: number,
  margin: number,
  desired: number,
  minimum: number,
): number => {
  const available = cardWidth - margin * 2;
  for (let scale = desired; scale >= minimum; scale -= 1) {
    if (textWidth(text, scale) <= available) return scale;
  }
  throw new Error(`og image: "${text}" does not fit in ${available}px`);
};
