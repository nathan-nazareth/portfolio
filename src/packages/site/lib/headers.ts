/**
 * The headers every served asset carries.
 *
 * The JSON-LD block is inline, so the policy allows it by hash rather than
 * opening `script-src` to `'unsafe-inline'`.
 */
import { createHash } from "node:crypto";
import { JSON_LD } from "./jsonld.ts";
import { LEDE } from "./profile.ts";

const hashOf = (source: string): string =>
  `'sha256-${createHash("sha256").update(source, "utf8").digest("base64")}'`;

export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' ${hashOf(JSON_LD)}`,
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self' https://formspree.io",
].join("; ");

/** The `_headers` file Cloudflare Workers assets reads at deploy time. */
export const HEADERS = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: ${CONTENT_SECURITY_POLICY}

/fonts/*
  Cache-Control: public, max-age=604800

/og/*
  Cache-Control: public, max-age=604800

/shots/*
  Cache-Control: public, max-age=604800
`;
