/**
 * The portfolio's project data.
 *
 * Private: nothing outside this package may import this file. Consumers
 * reach it through `src/packages/projects/index.ts`.
 */

export type ProjectLink = {
  label: string;
  href: string;
};

/** Everything the about page says about the author, beyond the projects. */
export type About = {
  /** The author's age in years. Update it on the birthday. */
  age: number;
  /** Where the author lives. */
  place: string;
  /** How the author is schooled. */
  schooling: string;
  /** What is being built right now. */
  now: string;
  /** The one-line ask that sits in the lede on the index. */
  ask: string;
  /** How the author works. */
  howIWork: string;
  /** What the author is looking for. */
  lookingFor: string;
  /** The contact form. */
  contact: {
    /** The Formspree endpoint the form posts to. */
    endpoint: string;
    /** The line above the form. */
    intro: string;
    /** The line under the form. */
    note: string;
  };
};

export type Profile = {
  name: string;
  handle: string;
  github: string;
  /** The address a visitor can write to, when the author publishes one. */
  email?: string;
  tagline: string;
  intro: string;
  note: string;
  about: About;
};

export type ProjectShot = {
  /** The path the screenshot is served from, relative to the site root. */
  route: string;
  alt: string;
  width: number;
  height: number;
};

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  detail: string[];
  stack: string[];
  year: string;
  status: "shipped" | "live" | "in development";
  /** Public source URL, when the repository is public. */
  source?: string;
  links: ProjectLink[];
  /** A screenshot of the project, served from the site's own assets. */
  shot?: ProjectShot;
};

export const PROJECTS: Project[] = [
  {
    slug: "westmarch",
    name: "Westmarch",
    tagline: "A duel resolver with a canon-checked Middle-earth roster",
    summary:
      "Pick two Middle-earth fighters, press Resolve, and get the same verdict every time — a deterministic combat engine checked against the books, with a session arena, a living guide and a SQLite duel archive behind it.",
    detail: [
      "The hard part was never the arithmetic. It was making the roster defensible: every fighter carries an age effect, an effective-power rating and a set of canon notes, and every verdict is checked against the outcome the books actually describe.",
      "Around that sits a site that has grown into a habit: a night-shift arena that runs matches on a timer, a guide with entries, places and articles, and a duel archive that remembers what happened.",
      "Runs on Bun with a SQLite database in the browser and a Cloudflare Worker in front of it. The whole history was rewritten to keep the source of the material out of the repository, so the books are quoted in the prose and nowhere else.",
    ],
    stack: ["TypeScript", "Bun", "Cloudflare Workers", "SQLite"],
    year: "2026",
    status: "shipped",
    source: "https://github.com/nathan-nazareth/westmarch",
    links: [
      { label: "Live site", href: "https://westmarch.n8-nazareth.workers.dev" },
    ],
  },
  {
    slug: "star-wars",
    name: "Star Wars: Galactic Battlefront",
    tagline: "A browser-native Star Wars game, no shipped assets",
    summary:
      "Fly between planets, fight through a film-order campaign, and cut droids apart with a real-geometry lightsaber — one Vite app, with every sound synthesized at runtime and no shipped audio or imagery beyond fonts and icons.",
    detail: [
      "The constraint that shaped it: no downloaded assets. Audio is synthesized, the lightsaber is geometry rather than a sprite sheet, and the whole thing ships as a single app you can open in a browser.",
      "The campaign follows the films in order, so the missions arrive in the sequence they were released.",
      "Built with React and Three.js on top of Vite. The source stays private; the trademark is not mine.",
    ],
    stack: ["TypeScript", "React", "Three.js", "Vite"],
    year: "2026",
    status: "in development",
    links: [],
  },
  {
    slug: "one-jump-to-rule-them-all",
    name: "One Jump to Rule Them All",
    tagline: "Super Mario Bros, but in Middle-Earth!",
    summary:
      "Mario's platformer feel carried into Middle-earth: pick a hero, grow through eight power-up forms, and run six biome levels from the Shire to Mordor, each ending in a boss fight.",
    detail: [
      "Three heroes with their own perks — hobbit, Legolas, Gimli — on a custom Canvas 2D engine with fixed-step updates, particles and audio.",
      "Eight power-up forms from halfling to eagle, each one changing how you move and what you can get through.",
      "Six levels follow the journey — Shire, Mirkwood, Laketown, Moria, Isengard, Mordor — and each ends in a boss fight that collapses once its health bar drains.",
    ],
    stack: ["TypeScript", "React", "Canvas", "Tailwind", "Vite", "Wrangler", "Workers"],
    year: "2026",
    status: "live",
    source: "https://github.com/nathan-nazareth/one-jump-to-rule-them-all",
    links: [
      { label: "Live site", href: "https://one-jump-to-rule-them-all.n8-nazareth.workers.dev" },
    ],
  },
  {
    slug: "lord-of-the-rinse",
    name: "Lord of the Rinse",
    tagline: "A soap business that takes orders, tracks revenue and settles payments",
    summary:
      "The unglamorous one: a working shop. Orders come in, revenue is tracked per period, payments settle over UPI, and an admin API sits behind the counter for everything else.",
    detail: [
      "Small, specific and complete — the sort of thing that has to be right rather than impressive. Order intake, revenue reporting, payment settlement and an admin surface for the rest.",
      "It replaced a spreadsheet, which is the highest praise a shop tool can get.",
      "The source is public; the name still needs its final shape.",
    ],
    stack: ["TypeScript", "Vite", "Vercel"],
    year: "2026",
    status: "live",
    source: "https://github.com/nathan-nazareth/lord-of-the-rinse-old",
    links: [
      { label: "Live site", href: "https://lord-of-the-rinse.vercel.app" },
    ],
  },
  {
    slug: "middle-earth-merriment",
    name: "Shadows of Middle-earth",
    tagline: "A Lord of the Rings action game — bow, sword, Rohirrim and trolls",
    summary:
      "A fast action game on a canvas: Aragorn, Legolas and Gimli against the wild places of Middle-earth, with a cycle of night and day running underneath it.",
    detail: [
      "Three heroes with real differences — Legolas is fast and fragile, Gimli is slow and hits like a hammer, Aragorn sits between them — fighting through a world that changes colour and light as the day turns.",
      "TanStack Start for the routing and server, React for the game itself, Radix and shadcn for the parts around it.",
      "The source is private; happy to walk through it in an interview.",
    ],
    stack: ["TypeScript", "TanStack Start", "React", "Vite"],
    year: "2026",
    status: "live",
    links: [
      { label: "Live site", href: "https://middle-earth-merriment.n8-nazareth.workers.dev" },
    ],
  },
  {
    slug: "super-kart",
    name: "Super Kart",
    tagline: "A top-down Mario Kart-style racer built from scratch",
    summary:
      "Canvas 2D, TypeScript, zero runtime dependencies: three laps against three rivals, seen from behind your kart in a Mode 7-style perspective.",
    detail: [
      "The track is a closed Catmull-Rom circuit resampled to uniform arc length, so laps are counted by progress along the curve instead of by driving over a line.",
      "Driving is a physics model with speed-dependent steering, a drift state machine that charges a mini-turbo, slow grass and bouncing walls. The rivals drive imperfect lines, so a player on full throttle is clearly faster.",
      "Everything is drawn procedurally — perspective camera with fog, rumble strips, particles, HUD and minimap — and the logic modules are DOM-free, so the suite runs a whole headless AI race under node --test.",
    ],
    stack: ["TypeScript", "Canvas 2D", "No dependencies", "node --test"],
    year: "2026",
    status: "live",
    source: "https://github.com/nathan-nazareth/mariokart-clone",
    links: [
      { label: "Live site", href: "https://mariokart-clone.n8-nazareth.workers.dev" },
    ],
    shot: {
      route: "shots/super-kart.webp",
      alt: "Super Kart seen from behind a kart on a track, with a minimap in the corner",
      width: 1280,
      height: 720,
    },
  },
];

export const PROFILE: Profile = {
  name: "Nathan Nazareth",
  handle: "nathan-nazareth",
  github: "https://github.com/nathan-nazareth",
  tagline: "Games, tools and the plumbing in between.",
  intro:
    "I build things that run in a browser: game engines with a spine of canon behind them, small business tools that have to be right rather than impressive, and the deploys and data layers that keep them honest.",
  note: `These ${PROJECTS.length} are the ones worth showing. Everything else is either private, or not finished enough to put a name on.`,
  about: {
    age: 14,
    place: "Goa",
    schooling: "homeschooled",
    now: "I am working on a Star Wars game for the browser, and on keeping these six projects alive.",
    ask: "I am looking for an internship or an apprenticeship.",
    howIWork:
      "TypeScript everywhere, Cloudflare for anything that has to run, and a package's public surface is its entry points and nothing else. I also write down why each decision went the way it did, so the reason survives the change.",
    lookingFor:
      "An internship or an apprenticeship, working on real code with someone who ships. I am not sure yet which shape it should take, which is why I am asking. I can work remotely, I can give ten hours a week, and I can start today.",
    contact: {
      endpoint: "https://formspree.io/f/xvkajowj",
      intro:
        "If you have an internship, an apprenticeship, a project that needs building, or a bug in one of these, this goes to my inbox.",
      note: "Just email. No newsletter, no list.",
    },
  },
};
