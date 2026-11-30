/**
 * Soundness checks for the project data.
 *
 * The list is edited by hand, so the mistakes that break the site — two
 * projects sharing a slug, a link that is not a URL, a live project with
 * nowhere to go — are caught before the pages are written.
 */
import type { About, Profile, Project } from "./data.ts";
import { SHOT_ROUTES } from "./shots.ts";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const YEAR = /^\d{4}$/;

/** A link that a browser can follow and that leaves the site over TLS. */
const isHttpsUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.length > 0;
  } catch {
    return false;
  }
};

/** The problems with the project list, empty when the list is sound. */
export const validateProjects = (projects: readonly Project[]): string[] => {
  const problems: string[] = [];
  const slugs = new Map<string, string>();

  for (const project of projects) {
    const at = `project "${project.name}"`;
    if (project.name.trim() === "") problems.push(`${at}: name is empty`);
    if (project.tagline.trim() === "") problems.push(`${at}: tagline is empty`);
    if (project.summary.trim() === "") problems.push(`${at}: summary is empty`);
    if (project.detail.length === 0) problems.push(`${at}: has no detail paragraphs`);
    if (!SLUG.test(project.slug)) problems.push(`${at}: slug "${project.slug}" is not kebab-case`);
    const twin = slugs.get(project.slug);
    if (twin !== undefined) problems.push(`${at}: slug "${project.slug}" is already used by "${twin}"`);
    else slugs.set(project.slug, project.name);
    if (!YEAR.test(project.year)) problems.push(`${at}: year "${project.year}" is not a year`);
    if (project.source !== undefined && !isHttpsUrl(project.source)) {
      problems.push(`${at}: source "${project.source}" is not an https URL`);
    }
    for (const link of project.links) {
      if (link.label.trim() === "") problems.push(`${at}: a link has no label`);
      if (!isHttpsUrl(link.href)) problems.push(`${at}: link "${link.href}" is not an https URL`);
    }
    if (project.status === "shipped" && project.links.length === 0) {
      problems.push(`${at}: is shipped but has no link`);
    }
    if (project.shot !== undefined) {
      if (!SHOT_ROUTES.includes(project.shot.route)) {
        problems.push(`${at}: shot "${project.shot.route}" is not a file the package ships`);
      }
      if (project.shot.alt.trim() === "") problems.push(`${at}: shot has no alt text`);
      if (project.shot.width <= 0 || project.shot.height <= 0) {
        problems.push(`${at}: shot has no size`);
      }
    }
  }

  return problems;
};

/** A Formspree form endpoint, the only place the contact form posts to. */
const isFormspreeEndpoint = (value: string): boolean => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "formspree.io" &&
      /^\/f\/[A-Za-z0-9]+$/.test(url.pathname)
    );
  } catch {
    return false;
  }
};

/** The problems with the about copy, empty when it is sound. */
const validateAbout = (about: About): string[] => {
  const problems: string[] = [];
  if (!Number.isInteger(about.age) || about.age <= 0 || about.age > 120) {
    problems.push("profile: age is not an age");
  }
  if (about.place.trim() === "") problems.push("profile: about has no place");
  if (about.schooling.trim() === "") problems.push("profile: about has no schooling");
  if (about.now.trim() === "") problems.push("profile: about has no now");
  if (about.ask.trim() === "") problems.push("profile: about has no ask");
  if (about.howIWork.trim() === "") problems.push("profile: about has no how it works");
  if (about.lookingFor.trim() === "") problems.push("profile: about has no looking for");
  if (!isFormspreeEndpoint(about.contact.endpoint)) {
    problems.push(`profile: contact endpoint "${about.contact.endpoint}" is not a Formspree form`);
  }
  if (about.contact.intro.trim() === "") problems.push("profile: contact has no intro");
  if (about.contact.note.trim() === "") problems.push("profile: contact has no note");
  return problems;
};

/** The problems with the profile, empty when it is sound. */
export const validateProfile = (profile: Profile): string[] => {
  const problems: string[] = [];
  if (profile.name.trim() === "") problems.push("profile: name is empty");
  if (!/^[a-z0-9-]+$/.test(profile.handle)) problems.push(`profile: handle "${profile.handle}" is not a slug`);
  if (!isHttpsUrl(profile.github)) problems.push(`profile: github "${profile.github}" is not an https URL`);
  if (profile.email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    problems.push(`profile: email "${profile.email}" is not an address`);
  }
  problems.push(...validateAbout(profile.about));
  return problems;
};
