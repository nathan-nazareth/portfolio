/**
 * The screenshots the site serves.
 *
 * The package owns its own assets, so the build script never has to know
 * where a file lives on disk — only where it ends up.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface ShotFile {
  /** The path the file is served from, relative to the site root. */
  readonly route: string;
  readonly bytes: Uint8Array;
}

const ASSET_DIR = join(import.meta.dirname, "..", "assets");

export const SHOT_FILES: readonly ShotFile[] = [
  {
    route: "shots/super-kart.webp",
    bytes: readFileSync(join(ASSET_DIR, "super-kart.webp")),
  },
];

/** The routes the package ships, for the project list to point at. */
export const SHOT_ROUTES: readonly string[] = SHOT_FILES.map((file) => file.route);
