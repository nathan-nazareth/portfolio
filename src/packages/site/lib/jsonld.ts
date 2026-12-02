/**
 * The structured-data payload.
 *
 * One place, because the page renderer embeds it and the security headers
 * hash those exact bytes. The graph describes the person, the site and the
 * work, which is what a search engine can show a visitor.
 */
import { PROJECTS, PROFILE } from "../../projects/index.ts";
import { SITE_URL } from "../config.ts";
import { LEDE } from "./profile.ts";

const PERSON_ID = `${SITE_URL}/#person`;

// Data flows in from data.ts, so `<` is escaped to `\u003c`: a future copy edit
// containing `</script>` cannot break out of the inline block, and the bytes the
// security headers hash stay identical to the bytes the renderer embeds.
export const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: PROFILE.name,
      url: SITE_URL,
      sameAs: [PROFILE.github],
      ...(PROFILE.email ? { email: PROFILE.email } : {}),
      description: LEDE,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: PROFILE.name,
      description: PROFILE.tagline,
      inLanguage: "en",
      author: { "@id": PERSON_ID },
    },
    {
      "@type": "ItemList",
      name: "Selected work",
      itemListElement: PROJECTS.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "CreativeWork",
          name: project.name,
          description: project.summary,
          url: `${SITE_URL}/projects/${project.slug}`,
        },
      })),
    },
  ],
}).replace(/</g, "\\u003c");
