import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

/**
 * Writes dist/_headers (Cloudflare Pages) after the build. It is generated
 * because the content security policy names every inline script by its hash,
 * and those change whenever the scripts do. Inline styles stay allowed: the
 * drawings set custom properties in style attributes, which cannot be hashed.
 */
export default function headers(): AstroIntegration {
  return {
    name: 'security-headers',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const hashes = new Set<string>();
        for (const file of await readdir(root, { recursive: true })) {
          if (!file.endsWith('.html')) continue;
          const html = await readFile(join(root, file), 'utf8');
          for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
            if (/\ssrc=|ld\+json/.test(attrs) || !body) continue;
            hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
          }
        }
        const csp = [
          "default-src 'self'",
          // cloudflareinsights: Cloudflare's own analytics beacon, when it is switched on
          `script-src 'self' https://static.cloudflareinsights.com ${[...hashes].join(' ')}`,
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "connect-src 'self' https://cloudflareinsights.com",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
          "frame-ancestors 'none'",
        ].join('; ');
        // Cloudflare drops any _headers line over 2,000 characters without a word
        if (csp.length > 1900) throw new Error(`content-security-policy is ${csp.length} characters; Cloudflare's limit is 2,000`);
        await writeFile(
          join(root, '_headers'),
          `/*
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: ${csp}
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

https://minkhantko.pages.dev/*
  X-Robots-Tag: noindex

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
`
        );
      },
    },
  };
}
