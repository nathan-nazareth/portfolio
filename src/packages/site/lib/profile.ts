/**
 * The sentences that describe the author, built from the profile data.
 *
 * One place, so the age lives in the data and every sentence that mentions
 * it cannot drift away from it.
 */
import { PROJECTS, PROFILE } from "../../projects/index.ts";

const { age, place, schooling } = PROFILE.about;

/** Spells a small count for the prose; larger counts fall back to digits. */
const countWord = (n: number): string =>
  (["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"] as const)[n] ?? String(n);

/** The lede on the index page, under the site title. */
export const LEDE = `I am ${age}. I live in ${place}, and ${PROFILE.intro} ${PROFILE.about.ask}`;

/** The short about block under the project list. */
export const PANEL = `I am ${age} and I live in ${place}. I am ${schooling}, so my hours are my own. Right now ${PROFILE.about.now}`;

/** The first paragraph on the about page. */
export const ABOUT_LEAD = `I am ${age}, I live in ${place}, and I am ${schooling}, which means my hours are my own. ${PROFILE.intro}`;

/** The line above the contact form. */
export const CONTACT_INTRO = `I am ${age}, so I read every message myself and I answer all of them. ${PROFILE.about.contact.intro}`;

/** The description the about page carries in its metadata. */
export const ABOUT_DESCRIPTION = `${PROFILE.name} is ${age}, in ${place}, and looking for an internship or an apprenticeship. ${countWord(PROJECTS.length)} things that run in a browser, and how they were built.`;
