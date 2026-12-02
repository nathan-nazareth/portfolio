/**
 * Check the links that leave the site.
 *
 * The build proves every internal link resolves inside `dist/`. Nothing
 * proves the addresses we point at are still there: a dead "Live site" link
 * looks like a working card until somebody clicks it.
 *
 * Only a missing page is a failure. Rate limits, timeouts and a server having
 * a bad afternoon are warnings, so a flaky third party cannot redden the build.
 */
import { PROJECTS, PROFILE } from "../src/packages/projects/index.ts";

const TIMEOUT_MS = 15000;

type Result = { url: string; status: number; note: string };

const externalUrls = (): string[] => {
  const urls = new Set<string>([PROFILE.github]);
  for (const project of PROJECTS) {
    if (project.source !== undefined) urls.add(project.source);
    for (const link of project.links) urls.add(link.href);
  }
  return [...urls];
};

const request = async (url: string): Promise<Result> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": "portfolio-link-check" },
    });
    return { url, status: response.status, note: "" };
  } catch (error) {
    return { url, status: 0, note: error instanceof Error ? error.message : String(error) };
  } finally {
    clearTimeout(timer);
  }
};

const results = await Promise.all(externalUrls().map(request));

/** Missing is a failure; unreachable, walled off or rate limited is a warning. */
const markOf = (status: number): "FAIL" | "warn" | "ok" => {
  if (status === 404 || status === 410) return "FAIL";
  // 401/403 can be a bot wall or a repo gone private: not proven dead, but
  // not proven alive either, so they may not sit in the silent ok bucket.
  if (status === 0 || status === 401 || status === 403 || status === 429 || status >= 500) return "warn";
  return "ok";
};

const failures: Result[] = [];
const warnings: Result[] = [];
for (const result of results) {
  const mark = markOf(result.status);
  if (mark === "FAIL") failures.push(result);
  if (mark === "warn") warnings.push(result);
  const label = result.status === 0 ? "unreachable" : String(result.status);
  console.log(`${mark.padEnd(4)} ${label.padEnd(10)} ${result.url}${result.note ? ` (${result.note})` : ""}`);
}

console.log(`\n${results.length} external links checked, ${failures.length} broken, ${warnings.length} uncertain`);

if (failures.length > 0) {
  console.error(`\nbroken links:\n${failures.map((f) => `  ${f.status} ${f.url}`).join("\n")}`);
  process.exit(1);
}
