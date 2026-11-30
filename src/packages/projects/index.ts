/**
 * Public entry point for the `projects` package.
 *
 * Import this from outside the package. The data itself lives in `lib/`.
 */
import { PROJECTS, PROFILE } from "./lib/data.ts";
import { validateProfile, validateProjects } from "./lib/validate.ts";

const problems = [...validateProjects(PROJECTS), ...validateProfile(PROFILE)];
if (problems.length > 0) {
  throw new Error(`projects: ${problems.join("; ")}`);
}

export { PROJECTS, PROFILE } from "./lib/data.ts";
export { SHOT_FILES, SHOT_ROUTES } from "./lib/shots.ts";
export { validateProfile, validateProjects } from "./lib/validate.ts";
export type { About, Profile, Project, ProjectLink, ProjectShot } from "./lib/data.ts";
export type { ShotFile } from "./lib/shots.ts";
