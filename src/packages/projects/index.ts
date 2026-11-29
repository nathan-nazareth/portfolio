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
export { validateProfile, validateProjects } from "./lib/validate.ts";
export type { Project, ProjectLink } from "./lib/data.ts";
