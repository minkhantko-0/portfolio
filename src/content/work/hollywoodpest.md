---
order: 2
title: HollywoodPest
summary: A celebrity and entertainment news site, with the newsroom behind it, built by one developer.
description: Case study of HollywoodPest, an entertainment news site designed and built by Min Khant Ko with Astro, Sanity, and Cloudflare.
role: Sole developer
client: HollywoodPest
fact: From design to launch
link:
  href: https://hollywoodpestmedia.com/
  label: Visit HollywoodPest
cover:
  src: ../../assets/work/hollywoodpest.webp
  alt: The HP Unfiltered show page on HollywoodPest, with the gold and black masthead, the section menu and the show’s title over a photo of its two hosts.
  caption: The page for HP Unfiltered, one of the site’s own video shows. Captured December 2026.
extra:
  src: ../../assets/work/hollywoodpest-news-tip.webp
  alt: The news tip page, with a promise of anonymity on the left and a form for the tip, files and optional contact details on the right.
  caption: The news tip form. Contact details are optional. Captured December 2026.
layers:
  - name: Newsroom
    icon: press
    parts: [Sanity Studio]
  - name: Site
    icon: screen
    parts: [Astro, Tailwind CSS, TypeScript, Pagefind]
  - name: Cloudflare
    icon: cloud
    parts: [Workers, D1, R2, Turnstile]
tech: [Astro, Sanity CMS, TypeScript, Tailwind CSS, Cloudflare Workers, D1, R2, Pagefind]
---

## What it is

HollywoodPest covers breaking news, celebrities, sports, and viral stories, and runs its own Originals video shows. Readers get a public site. Editors get a newsroom to write, schedule, and publish from.

## What I did

- Designed, built, and launched the whole thing alone.
- Built the site with Astro as static pages, served from Cloudflare.
- Set up the newsroom in Sanity Studio, with scheduled publishing and automatic redirects.
- Built the news tip forms and protected them with Turnstile.
- Added nightly backups, and structured data for Google and AI search.
