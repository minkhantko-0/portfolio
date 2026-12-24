# minkhantko.com

The portfolio of Min Khant Ko, a full-stack software engineer in Bangkok, Thailand. It is a hand-drawn site: a paper plane that flies the route of the work around a globe and then down the page, an isometric town where every building is a project, and a desk with a working lamp and clock.

Live at [minkhantko.com](https://minkhantko.com).

## Stack

- [Astro](https://astro.build) 7, static output, TypeScript
- Tailwind CSS 4, plus one plain stylesheet per section
- Three.js for the globe and GSAP for scroll animation, both loaded only when needed
- Cloudflare Pages, deployed by GitHub Actions

## Run it

Needs Node 22.12 or newer.

```sh
npm ci
npm run dev       # http://localhost:4321
npm run check     # type check
npm run build     # production build in dist/
npm run preview   # serve the build
```

## Where things are

| To change | Edit |
| :-- | :-- |
| Profile, jobs, projects, skills, education | `src/data/resume.ts` |
| The stops on the globe | `src/data/route.ts` |
| Buildings in the town | `src/data/town.ts` |
| Case studies (`/work/...`) | `src/content/work/*.md` |
| Header and footer links | `src/data/nav.ts` |
| Colors and fonts, light and dark | `src/styles/base.css` |
| Globe colors | `src/globe/palette.ts` |
| Security headers | `src/integrations/headers.ts` |
| The CV | `scripts/build_cv.py` |

`/llms.txt` is generated from `resume.ts`, and `_headers` is generated after each build because the content security policy lists the hash of every inline script. `npm run preview` does not apply those headers.

### The CV

The PDF in `public/` is generated, so edit the script and not the file. It needs [uv](https://docs.astral.sh/uv/):

```sh
uv run --with reportlab python scripts/build_cv.py
```

The CV and `resume.ts` are separate copies of the same facts. Change them together.

### Fonts

The files in `src/assets/fonts` are cut down to basic Latin and a little punctuation. A character outside that set falls back to a system font. The fonts are under the SIL Open Font License; each license is next to its file.

## Conventions

- **Color:** the action color is for links and buttons only, the accent is for handwriting and drawn ink, and the highlight appears at most once per screen.
- **Type:** Fraunces for headings, Hanken Grotesk for text, JetBrains Mono for dates and tags. Shantell Sans is for the name and margin notes, never for facts.
- **Job titles:** Title Case, and identical on the site and the CV.
- **Without JavaScript or with reduced motion,** everything must still be readable.

## Deploy

A push to `development` type-checks, builds and deploys to Cloudflare Pages (`.github/workflows/deploy.yml`). Work on a branch and merge by pull request.
