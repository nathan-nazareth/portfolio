/**
 * The font files the site serves.
 *
 * The package owns its own assets, so the build script never has to know
 * where a file lives on disk.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface FontFile {
  /** The path the file is served from, relative to the site root. */
  readonly route: string;
  readonly bytes: Uint8Array;
}

const ASSET_DIR = join(import.meta.dirname, "..", "assets", "fonts");

export const FONT_FILES: readonly FontFile[] = [
  {
    route: "fonts/fraunces-latin.woff2",
    bytes: readFileSync(join(ASSET_DIR, "fraunces-latin.woff2")),
  },
];
