import type { RoughAnnotationType } from 'rough-notation/lib/model';
import { initTilt } from './tilt';
import { initTown } from './town';
import { initDesk } from './desk';
import { initNotebook } from './notebook';
import { initTakeoff } from './takeoff';
import { initDownloads } from './download';
import { initMagnets } from './magnet';
import { initHover } from './hover';
import { initMotionToggle } from './motion';
import { initSkyplane } from './skyplane';
import type { Flight } from '../globe/flight';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ink is named, not copied: the drawn strokes hold the custom property itself,
// so what is already on the page changes colour with the theme
const ACCENT = 'var(--color-accent)';
const HIGHLIGHT = 'var(--color-highlight)';

// This module is running, so the inline watchdog in Base.astro, which strips
// `.js` to un-hide every [data-enter] block if the bundle never arrives, has
// done its job. Cancel it before it can fire mid-fetch.
clearTimeout(window.__revealFallback);

// ---------- entrances: the parts of each [data-enter] block arrive in reading order ----------
// CSS does the moving (global.css); this sets the stagger index on the children
// and flips the class once, when the block's top is about 88% down the screen.
const entered = new WeakSet<Element>();
{
  const blocks = document.querySelectorAll<HTMLElement>('[data-enter]');
  const finish = (el: HTMLElement) => {
    if (entered.has(el)) return;
    entered.add(el);
    // the entrance's own timing lets go here, so a child that leans toward the
    // pointer (tilt.ts) answers at once instead of waiting its turn in the stagger
    el.classList.add('is-done');
    el.dispatchEvent(new Event('enter:done'));
  };
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    blocks.forEach((b) => {
      b.classList.add('is-in');
      finish(b);
    });
  } else {
    blocks.forEach((b) => {
      Array.from(b.children).forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i)));
    });
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          const el = e.target as HTMLElement;
          el.classList.add('is-in');
          // the last child's transform transition is the last thing to settle;
          // the timeout covers a child that has no transition to end
          const last = el.lastElementChild;
          last?.addEventListener('transitionend', () => finish(el), { once: true });
          setTimeout(() => finish(el), 1800);
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }
    );
    blocks.forEach((b) => io.observe(b));
  }
}

/**
 * Everything GSAP-driven, behind a dynamic import. GSAP is ~56 KB gzipped and
 * this whole function is skipped under `prefers-reduced-motion`, so it has no
 * business in the bundle those visitors download.
 */
type Motion = { gsap: typeof import('gsap').gsap; ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger };
let resolveMotion: (m: Motion) => void = () => {};
/** resolves once GSAP and ScrollTrigger are loaded and registered (never, under reduced motion) */
const motionLoaded = new Promise<Motion>((r) => (resolveMotion = r));

async function initMotion() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  resolveMotion({ gsap, ScrollTrigger });

  /** set a path up to be "drawn" (hidden stroke, revealed by dashoffset → 0) */
  const prepDraw = (path: SVGPathElement) => {
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    return len;
  };

  // ---------- hero underline: drawn once the letters have landed ----------
  {
    const underlinePaths = document.querySelectorAll<SVGPathElement>('#hero-underline .draw-path');
    // the case pages have no hero
    if (underlinePaths.length) {
      underlinePaths.forEach(prepDraw);
      gsap.to(underlinePaths, {
        strokeDashoffset: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: 'power1.inOut',
        delay: 0.7,
      });
    }
  }

  // the font swap changes layout heights, so trigger positions computed at
  // module load are stale; recompute once the swap has actually happened.
  // The town's cards are hidden until chosen, so the same again on a swap.
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('town:card', () => ScrollTrigger.refresh());

  // ---------- a link straight to a section lands there ----------
  // The browser starts a smooth scroll to the #target, and ScrollTrigger's
  // first measure puts the page back where it was, which ends it at the top.
  // So go there outright after each early measure, until the reader takes over.
  {
    const target = () => {
      try {
        return location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      } catch {
        return null;
      }
    };
    if (target()) {
      let live = true;
      const land = () => {
        if (live) target()?.scrollIntoView({ behavior: 'instant', block: 'start' });
      };
      const signs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
      const stop = () => {
        live = false;
        ScrollTrigger.removeEventListener('refresh', land);
        signs.forEach((ev) => removeEventListener(ev, stop));
      };
      ScrollTrigger.addEventListener('refresh', land);
      signs.forEach((ev) => addEventListener(ev, stop, { passive: true }));
      land();
      // once more when the section's own entrance has settled: until then its
      // heading is not yet where it will stand
      setTimeout(land, 1500);
      setTimeout(stop, 4000);
    }
  }

  // ---------- the papers land on the desk ----------
  {
    const desk = document.querySelector<HTMLElement>('[data-desk]');
    const papers = desk ? gsap.utils.toArray<HTMLElement>('.desk-item, .desk-clock') : [];
    if (desk && papers.length) {
      gsap.from(papers, {
        y: -28,
        scale: 1.06,
        rotation: (i) => (i % 2 ? 5 : -5),
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: desk, start: 'top 72%', once: true },
      });
    }
  }

  // ---------- the town folds up out of the paper as it arrives (scroll-driven) ----------
  {
    const town = document.querySelector<HTMLElement>('[data-town]');
    const blds = town ? gsap.utils.toArray<HTMLElement>('.bld') : [];
    // already in view (a reload at #projects): it stands, no theatre
    if (town && blds.length && town.getBoundingClientRect().top > innerHeight * 0.9) {
      gsap.set(blds, { '--p': 0 });
      gsap.to(blds, {
        '--p': 1,
        duration: 1,
        ease: 'back.out(1.3)',
        stagger: { each: 0.1, from: 'center' },
        scrollTrigger: { trigger: town, start: 'top 85%', end: 'top 20%', scrub: 0.5 },
      });
    }
  }

  // ---------- the KBZ Wiki chat types itself when the flagship arrives ----------
  {
    const thread = document.querySelector<HTMLElement>('[data-chat]');
    if (thread) {
      const msgs = Array.from(thread.querySelectorAll<HTMLElement>('.ui-msg:not(.ui-typing)'));
      const typing = thread.querySelector<HTMLElement>('.ui-typing');
      gsap.set(msgs, { autoAlpha: 0, y: 10 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: thread, start: 'top 85%', once: true }, delay: 0.3 });
      msgs.forEach((m) => {
        const fromBot = !m.classList.contains('ui-msg-me');
        if (fromBot && typing) {
          tl.set(typing, { display: 'flex' }).to({}, { duration: 0.9 }).set(typing, { display: 'none' });
        } else {
          tl.to({}, { duration: 0.35 });
        }
        tl.to(m, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' });
      });
    }
  }

  // ---------- the booking calendar stamps its day ----------
  gsap.utils.toArray<HTMLElement>('.ui-today').forEach((day) => {
    gsap.from(day, {
      scale: 1.7,
      autoAlpha: 0,
      duration: 0.5,
      ease: 'power3.out',
      scrollTrigger: { trigger: day, start: 'top 85%', once: true },
    });
  });

  // ---------- the postmark comes down on the postcard ----------
  {
    const mark = document.querySelector<SVGElement>('[data-postmark]');
    if (mark) {
      const card = mark.closest('[data-postcard]');
      gsap
        .timeline({ scrollTrigger: { trigger: mark, start: 'top 80%', once: true } })
        // after the card itself has landed (motion.css)
        .from(mark, { scale: 2, rotation: 14, autoAlpha: 0, duration: 0.32, ease: 'power3.in', delay: 1.05 })
        .fromTo(card, { y: 0 }, { y: 4, duration: 0.07, yoyo: true, repeat: 1, ease: 'power1.out', clearProps: 'transform' });
    }
  }

  // ---------- hand-drawn arrows: draw their strokes on entering the viewport ----------
  document.querySelectorAll<SVGSVGElement>('svg[data-draw]').forEach((svg) => {
    const paths = svg.querySelectorAll<SVGPathElement>('.draw-path');
    paths.forEach(prepDraw);
    gsap.to(paths, {
      strokeDashoffset: 0,
      duration: 1.1,
      stagger: 0.3,
      ease: 'power1.inOut',
      scrollTrigger: { trigger: svg, start: 'top 90%', once: true },
    });
  });
}

const motionReady = prefersReducedMotion
  ? Promise.resolve()
  : initMotion().catch(() => {
      // GSAP's chunk did not arrive: the page simply stands still
    });

// ---------- the route: open; the one globe moves in beside it as the reader arrives ----------
let flight: Flight | undefined;
const route = document.querySelector<HTMLElement>('[data-route]');
const wide = matchMedia('(min-width: 1024px)');
const smooth: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';
/** the stops are on screen, or about to be */
let nearRoute = false;
const isRouteOpen = () => !!route?.classList.contains('is-open');
const stops = Array.from(document.querySelectorAll<HTMLDetailsElement>('.chapter details'));
/** heights changed: every scroll trigger below is stale */
const remeasure = () => void motionLoaded.then(({ ScrollTrigger }) => ScrollTrigger.refresh());

/** scroll once the page has its new height: a ScrollTrigger refresh cancels a
 *  smooth scroll that is already under way */
const scrollSoon = (el: HTMLElement, block: ScrollLogicalPosition) =>
  setTimeout(() => el.scrollIntoView({ behavior: smooth, block }), 150);

/** the globe sits in the hero, or beside the open route while the reader is there on a wide screen */
const placeGlobe = () => {
  const globe = document.getElementById('globe');
  const home = document.querySelector<HTMLElement>('[data-globe-home]');
  const slot = document.querySelector<HTMLElement>('[data-globe-slot]');
  if (!globe || !home || !slot) return;
  const to = isRouteOpen() && nearRoute && wide.matches ? slot : home;
  if (globe.parentElement === to) return;
  home.querySelector('.globe-copy')?.remove();
  if (to === slot) {
    // the hero keeps a copy of the drawing, so scrolling back up finds no hole
    const copy = document.createElement('div');
    copy.className = 'globe globe-copy';
    copy.setAttribute('aria-hidden', 'true');
    const drawing = globe.querySelector('#globe-svg')?.cloneNode(true) as SVGElement | undefined;
    drawing?.removeAttribute('id');
    if (drawing) copy.append(drawing);
    home.append(copy);
  }
  to.prepend(globe);
  flyHere();
};
/** beside the route the scroll flies the plane; in the hero it tours by itself */
const flyHere = () => {
  if (document.getElementById('globe')?.closest('[data-globe-slot]')) flight?.start();
  else flight?.stop();
};

const setRoute = (open: boolean) => {
  if (!route) return;
  route.classList.toggle('is-open', open);
  const toggle = route.querySelector<HTMLButtonElement>('[data-route-toggle]');
  toggle?.setAttribute('aria-expanded', String(open));
  placeGlobe();
  remeasure();
};

const openStop = (id: string) => {
  const chapter = document.querySelector<HTMLElement>(`.chapter[data-stop="${id}"]`);
  if (!chapter) return;
  if (!isRouteOpen()) setRoute(true);
  const details = chapter.querySelector('details');
  if (details) details.open = true;
  scrollSoon(chapter, wide.matches ? 'center' : 'start');
};

if (route) {
  // a stop is a heading that opens on a phone, and simply open on a wide screen
  const layStops = () => {
    stops.forEach((d) => (d.open = wide.matches));
    placeGlobe();
  };
  layStops();
  // the hero and the stops are screens apart, so nobody sees the globe move
  const journey = route.querySelector('.journey');
  if (journey && 'IntersectionObserver' in window)
    new IntersectionObserver(
      ([e]) => {
        nearRoute = e.isIntersecting;
        placeGlobe();
      },
      { rootMargin: '25% 0px' }
    ).observe(journey);
  wide.addEventListener('change', layStops);
  stops.forEach((d) =>
    d.querySelector('summary')?.addEventListener('click', (e) => {
      if (wide.matches) e.preventDefault();
    })
  );
  route.querySelector('[data-route-toggle]')?.addEventListener('click', () => {
    const open = !isRouteOpen();
    setRoute(open);
    if (open) scrollSoon(route, 'start');
  });
  route.querySelector('[data-route-close]')?.addEventListener('click', () => {
    setRoute(false);
    route.scrollIntoView({ behavior: 'instant', block: 'center' });
    route.querySelector<HTMLElement>('[data-route-toggle]')?.focus({ preventScroll: true });
  });
  document.querySelectorAll('.chapter details').forEach((d) => d.addEventListener('toggle', remeasure));
}

// ---------- the 3D globe: on the visitor's first move, or well after load if they never move ----------
// Reduced motion, Save-Data and no-WebGL visitors keep the drawn globe, which is
// the finished composition anyway. The module (Three.js inside) is its own chunk,
// and parsing it plus rasterising the skin is real main-thread work, so it waits
// for a sign of life (a scroll, a pointer, a touch, a key) rather than landing
// in the middle of the first seconds.
{
  const root = document.getElementById('globe');
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (root && !prefersReducedMotion && !saveData) {
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      import('../globe/scene')
        .then(({ mountGlobe }) => mountGlobe(root))
        .then(async (globe) => {
          window.__globe = globe;
          root.dispatchEvent(new CustomEvent('globe:live'));
          // the flight needs both the globe and the scroll engine
          const [{ gsap }, { createFlight }] = await Promise.all([motionLoaded, import('../globe/flight')]);
          flight = createFlight(globe, gsap);
          if (root.closest('[data-globe-slot]')) flight?.start();
        })
        .catch(() => {
          // no WebGL, or the texture failed: the drawing stays
        });
    };
    const soon = () => ('requestIdleCallback' in window ? requestIdleCallback(() => start(), { timeout: 1500 }) : setTimeout(start, 300));
    const signs = ['scroll', 'pointermove', 'pointerdown', 'touchstart', 'keydown'] as const;
    const onSign = () => {
      signs.forEach((ev) => removeEventListener(ev, onSign));
      soon();
    };
    signs.forEach((ev) => addEventListener(ev, onSign, { passive: true, once: false }));
    setTimeout(onSign, 4000);
  }
}

// ---------- the desk ----------
initDesk();
initNotebook();

// ---------- the paper town ----------
initTown();

// ---------- things that lean toward the hand ----------
initTilt();
initMagnets();
initHover();

// ---------- the two keys that do more than follow a link ----------
initTakeoff();
initDownloads();

// ---------- the paper plane that flies down the page, and the button that stops it ----------
initMotionToggle();
if (!prefersReducedMotion) initSkyplane();

// ---------- the jobs: a row grows open, and a link to a job opens it ----------
{
  // a row takes 360ms to grow (experience.css); measure again after that, and
  // later still when a link is scrolling there, since a refresh stops the scroll
  let grown = 420;
  let timer: ReturnType<typeof setTimeout>;
  document.querySelectorAll('.job details').forEach((d) =>
    d.addEventListener('toggle', () => {
      remeasure();
      clearTimeout(timer);
      timer = setTimeout(remeasure, grown);
      grown = 420;
    })
  );
  const openJob = (hash: string) => {
    if (!hash.startsWith('#job-')) return;
    const job = document.getElementById(hash.slice(1));
    const details = job?.querySelector('details');
    if (!job || !details) return;
    if (!details.open) grown = 1800;
    details.open = true;
    scrollSoon(job, 'start');
  };
  openJob(location.hash);
  addEventListener('hashchange', () => openJob(location.hash));
  // pressing the same link twice changes no hash
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#job-"]').forEach((a) => a.addEventListener('click', () => openJob(a.hash)));
}

// ---------- the two greetings: a press says something else ----------
document.querySelectorAll<HTMLButtonElement>('[data-bubble]').forEach((b) =>
  b.addEventListener('click', () => {
    b.querySelectorAll<HTMLElement>('[data-say]').forEach((p) => (p.hidden = !p.hidden));
    b.classList.remove('is-said');
    void b.offsetWidth; // so the pop plays again
    b.classList.add('is-said');
  })
);

// ---------- the About statement inks in as it is read ----------
// Each word watches its own position (CSS scroll timelines); readable before it
// fills. Browsers without scroll timelines, and reduced motion, get full ink.
if (CSS.supports('animation-timeline: view()') && !prefersReducedMotion) {
  document.querySelectorAll<HTMLElement>('[data-fill]').forEach((el) => {
    const words = (el.textContent || '').trim().split(/\s+/);
    el.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.textContent = word;
      el.append(span, i < words.length - 1 ? ' ' : '');
    });
    el.classList.add('is-filling');
  });
}

// ---------- the call timer on the drawn MyanCare screen ticks while it is on screen ----------
{
  const timer = document.querySelector<HTMLElement>('[data-timer]');
  if (timer && 'IntersectionObserver' in window && !prefersReducedMotion) {
    let seconds = parseInt(timer.dataset.timer || '0', 10);
    let handle: ReturnType<typeof setInterval> | undefined;
    const paint = () => {
      timer.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    };
    new IntersectionObserver(([e]) => {
      clearInterval(handle);
      if (e.isIntersecting) {
        handle = setInterval(() => {
          seconds += 1;
          paint();
        }, 1000);
      }
    }).observe(timer);
  }
}

// ---------- the clocks: his time against the visitor's, from the visitor's own settings ----------
{
  const clocks = document.querySelectorAll<HTMLElement>('[data-clock]');
  if (clocks.length) {
    const fmt = (zone?: string) =>
      new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', timeZone: zone }).format(new Date());
    const tick = () => {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const here = fmt('Asia/Bangkok');
      const there = fmt();
      const same = zone === 'Asia/Bangkok' || here === there;
      const where = zone.split('/').pop()?.replace(/_/g, ' ') || 'where you are';
      clocks.forEach((el) => {
        el.textContent = same
          ? `It’s ${here} here in Thailand. ${el.dataset.clockTail || ''}`.trim()
          : `It’s ${here} here in Thailand and ${there} in ${where}. ${el.dataset.clockTail || ''}`.trim();
      });
    };
    tick();
    setInterval(tick, 30000);
  }
}

// ---------- globe pins: hover or focus names the client; press opens the route at that stop ----------
{
  const globe = document.getElementById('globe');
  const tip = document.getElementById('map-tip');
  if (globe && tip) {
    const countryEl = tip.querySelector<HTMLElement>('[data-tip-country]')!;
    const clientEl = tip.querySelector<HTMLElement>('[data-tip-client]')!;
    const show = (pin: HTMLElement) => {
      countryEl.textContent = pin.dataset.country || '';
      clientEl.textContent = pin.dataset.client || '';
      countryEl.style.color = 'home' in pin.dataset ? 'var(--color-ink)' : ACCENT;
      // park the tip beside the pin, on whichever side has room
      const g = globe.getBoundingClientRect();
      const r = pin.getBoundingClientRect();
      const onLeft = r.left - g.left > g.width * 0.6;
      const x = onLeft ? r.left - g.left - 12 - tip.offsetWidth : r.right - g.left + 12;
      const y = r.top - g.top + r.height / 2 - tip.offsetHeight / 2;
      tip.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
      tip.classList.add('is-on');
    };
    const hide = () => tip.classList.remove('is-on');
    globe.querySelectorAll<HTMLButtonElement>('button.pin').forEach((pin) => {
      pin.addEventListener('pointerenter', () => show(pin));
      pin.addEventListener('pointerleave', hide);
      pin.addEventListener('focus', () => show(pin));
      pin.addEventListener('blur', hide);
      pin.addEventListener('click', () => {
        // the stops live in the route, which may still be folded away
        openStop(pin.dataset.stop || '');
      });
    });
  }
}

// ---------- rough-notation: hand-drawn underlines/highlights on key phrases ----------
// Runs even with reduced motion (duration 0 = static ink, no animation).
const colors: Record<string, string> = {
  underline: ACCENT,
  highlight: HIGHLIGHT,
};

// assigned by the lazy import below, before anything is ever observed
let annotate: typeof import('rough-notation').annotate;

const annotated = new WeakSet<Element>();
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || annotated.has(entry.target)) continue;
      annotated.add(entry.target);
      const el = entry.target as HTMLElement;
      const type = (el.dataset.annotate || 'underline') as RoughAnnotationType;
      const annotation = annotate(el, {
        type,
        color: colors[type] || ACCENT,
        strokeWidth: 2,
        padding: 3,
        multiline: true,
        iterations: 2,
        animationDuration: prefersReducedMotion ? 0 : 900,
      });
      // rough-notation measures the text at show() time, so drawing while an
      // ancestor is still mid-transform lands the ink in the wrong place.
      // Wait for the block's entrance to finish.
      const show = () => setTimeout(() => annotation.show(), prefersReducedMotion ? 0 : 250);
      const host = prefersReducedMotion ? null : el.closest('[data-enter]');
      if (host && !entered.has(host)) {
        host.addEventListener('enter:done', show, { once: true });
      } else {
        show();
      }
      observer.unobserve(el);
    }
  },
  { threshold: 0.6 }
);

// Observe only once the webfonts have loaded and the motion layer is in place:
// rough-notation measures text (fallback-font metrics misplace the ink).
Promise.all([document.fonts.ready, motionReady]).then(async () => {
  const targets = document.querySelectorAll('[data-annotate]');
  if (!targets.length) return;
  ({ annotate } = await import('rough-notation'));
  targets.forEach((el) => observer.observe(el));
});
