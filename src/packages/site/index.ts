/**
 * Public entry points for the `site` package.
 *
 * Everything outside the package imports from here only.
 */
export {
  FAVICON,
  ROBOTS,
  SITEMAP,
  renderAbout,
  renderIndex,
  renderNotFound,
  renderProject,
  renderThanks,
} from "./lib/render.ts";
export { CONTENT_SECURITY_POLICY, HEADERS } from "./lib/headers.ts";
export { FONT_FILES } from "./lib/fonts.ts";
export type { FontFile } from "./lib/fonts.ts";
export { JSON_LD } from "./lib/jsonld.ts";
export { OG_CARDS, OG_IMAGE, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "./lib/og.ts";
export type { OgCard } from "./lib/og.ts";
export { STYLES } from "./lib/styles.ts";
export { SITE_URL } from "./config.ts";
