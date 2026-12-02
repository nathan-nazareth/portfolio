/**
 * Tests for the project data's soundness checks.
 */
import { describe, expect, it } from "vitest";
import { PROJECTS, PROFILE, validateProfile, validateProjects, type Project } from "../index.ts";

const project = (overrides: Partial<Project> = {}): Project => ({
  slug: "sample",
  name: "Sample",
  tagline: "A sample project",
  summary: "What it does.",
  detail: ["How it works."],
  stack: ["TypeScript"],
  year: "2026",
  status: "in development",
  links: [],
  ...overrides,
});

describe("project data", () => {
  it("is sound", () => {
    expect(validateProjects(PROJECTS)).toEqual([]);
    expect(validateProfile(PROFILE)).toEqual([]);
  });

  it("catches a slug two projects share", () => {
    const problems = validateProjects([project(), project({ name: "Twin" })]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('slug "sample" is already used');
  });

  it("catches a slug that is not a URL path", () => {
    expect(validateProjects([project({ slug: "Sample Project" })])[0]).toContain("not kebab-case");
  });

  it("catches a shipped project with nowhere to go", () => {
    expect(validateProjects([project({ status: "shipped" })])[0]).toContain("has no link");
  });

  it("catches a screenshot the package does not ship", () => {
    const problems = validateProjects([
      project({ shot: { route: "shots/nowhere.png", alt: "A thing", width: 10, height: 10 } }),
    ]);
    expect(problems[0]).toContain('shot "shots/nowhere.png" is not a file the package ships');
  });
  it("catches a screenshot with no alt text", () => {
    const problems = validateProjects([
      project({ shot: { route: "shots/super-kart.webp", alt: "  ", width: 10, height: 10 } }),
    ]);
    expect(problems[0]).toContain("shot has no alt text");
  });

  it("catches a screenshot with no size", () => {
    const problems = validateProjects([
      project({ shot: { route: "shots/super-kart.webp", alt: "A thing", width: 0, height: 10 } }),
    ]);
    expect(problems[0]).toContain("shot has no size");
  });

  it("catches a source that is not an https URL", () => {
    const problems = validateProjects([project({ source: "http://example.com/repo" })]);
    expect(problems[0]).toContain('source "http://example.com/repo" is not an https URL');
  });

  it("catches a link that is not a URL at all", () => {
    const problems = validateProjects([
      project({ links: [{ label: "Live site", href: "not a url" }] }),
    ]);
    expect(problems[0]).toContain("is not an https URL");
  });

  it("leaves a live project without a link alone", () => {
    expect(validateProjects([project({ status: "live" })])).toEqual([]);
  });

  it("catches a link that is not an https URL", () => {
    const problems = validateProjects([
      project({ links: [{ label: "Live site", href: "http://example.com" }] }),
    ]);
    expect(problems[0]).toContain("not an https URL");
  });

  it("catches an https link with nothing behind it", () => {
    const problems = validateProjects([
      project({ links: [{ label: "Live site", href: "https://" }] }),
    ]);
    expect(problems[0]).toContain("not an https URL");
  });

  it("catches empty copy", () => {
    const problems = validateProjects([project({ name: " ", tagline: "", summary: "" })]);
    expect(problems).toHaveLength(3);
  });

  it("catches a profile that cannot be linked to", () => {
    expect(
      validateProfile({ ...PROFILE, name: "N", handle: "not a handle", github: "http://x" }),
    ).toHaveLength(2);
  });

  it("accepts a published email address and rejects a broken one", () => {
    expect(validateProfile({ ...PROFILE, email: "nathan@example.com" })).toEqual([]);
    expect(validateProfile({ ...PROFILE, email: "not-an-address" })).toHaveLength(1);
  });

  it("accepts the about copy the site publishes", () => {
    expect(validateProfile(PROFILE)).toEqual([]);
  });

  it("catches a contact form that does not post to Formspree", () => {
    const problems = validateProfile({
      ...PROFILE,
      about: { ...PROFILE.about, contact: { ...PROFILE.about.contact, endpoint: "https://example.com/f/x" } },
    });
    expect(problems[0]).toContain("is not a Formspree form");
  });

  it("catches a contact endpoint that is not a URL at all", () => {
    const problems = validateProfile({
      ...PROFILE,
      about: { ...PROFILE.about, contact: { ...PROFILE.about.contact, endpoint: "formspree" } },
    });
    expect(problems[0]).toContain("is not a Formspree form");
  });

  it("catches an age that is not an age", () => {
    const problems = validateProfile({ ...PROFILE, about: { ...PROFILE.about, age: 0 } });
    expect(problems[0]).toContain("age is not an age");
  });

  it("catches about copy that was left empty", () => {
    const problems = validateProfile({
      ...PROFILE,
      about: { ...PROFILE.about, now: " ", howIWork: "", lookingFor: "" },
    });
    expect(problems).toHaveLength(3);
  });
});
