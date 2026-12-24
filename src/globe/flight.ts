/**
 * The paper plane on the globe. In the hero it tours the route by itself, leg
 * after leg, the globe turning under it; a hand on the globe (or focus, or the
 * pause button) stops it, and it carries on a moment after.
 *
 * Beside the open route (Experience.astro) the scroll flies it instead, as the
 * chapters pass. One GSAP timeline, scrubbed by the chapters' scroll
 * position, owns everything: the globe turns to follow the plane, the leg's
 * dashed trail draws in behind it, the chapter it lands at is lit, the count
 * under the globe reads "3 of 7". Native scroll; the scrollbar tells the
 * truth; nothing is captured.
 *
 * The scrubbed flight runs only where the globe is held beside the chapters
 * (wide screens). Paused, the whole route is drawn and the plane is at home.
 */
import { BufferGeometry, Group, Line, LineDashedMaterial, Vector3 } from 'three';
import type { gsap as Gsap } from 'gsap';
import type { GlobeHandle } from './scene';
import { route } from '../data/route';
import { palettes, currentTheme } from './palette';
import { motionOn } from '../scripts/motion';
import { along, createPlane, type Pose } from './plane';

const SEGMENTS = 72;

/** the stops in flying order: home first and last */
function legs() {
  const home = route.find((s) => s.home) ?? route[route.length - 1];
  const stops = route.filter((s) => s !== home);
  const order = [home, ...stops, home];
  return order.slice(1).map((to, i) => ({ from: order[i], to }));
}

function lonLatOf(v: Vector3) {
  const u = v.clone().normalize();
  const lat = Math.asin(u.y) * (180 / Math.PI);
  // inverse of toPoint: x = -cos(phi) sinθ, z = sin(phi) sinθ, phi = lon + 180
  const phi = Math.atan2(u.z, -u.x) * (180 / Math.PI);
  let lon = phi - 180;
  if (lon < -180) lon += 360;
  return { lon, lat };
}

export interface Flight {
  /** the globe is beside the open route: fly with the scroll. Never a
   *  ScrollTrigger.refresh() here: this runs mid-scroll and would stop it */
  start(): void;
  /** the globe is back in the hero: the plane tours by itself */
  stop(): void;
}

export function createFlight(globe: GlobeHandle, gsap: typeof Gsap): Flight | undefined {
  const chapters = Array.from(document.querySelectorAll<HTMLElement>('.chapter'));
  const list = document.querySelector<HTMLElement>('.chapters');
  const count = document.querySelector<HTMLElement>('[data-count-current]');
  const journey = document.querySelector<HTMLElement>('.journey');
  if (!chapters.length || !list) return;

  // ---------- geometry on the globe ----------
  const rig = new Group();
  globe.surface.add(rig);
  const R = globe.radius;
  const dashes = new LineDashedMaterial({ dashSize: 6, gapSize: 5, transparent: true, opacity: 0.85 });
  const ways = legs().map(({ from, to }) => ({
    from: globe.point(from.lon, from.lat).normalize(),
    to: globe.point(to.lon, to.lat).normalize(),
  }));
  // each trail lies just clear of the uneven paper; the plane flies above it
  const trails = ways.map(({ from, to }) => {
    const points = Array.from({ length: SEGMENTS + 1 }, (_, i) => along(from, to, i / SEGMENTS).multiplyScalar(R * 1.014));
    const line = new Line(new BufferGeometry().setFromPoints(points), dashes);
    line.computeLineDistances();
    rig.add(line);
    return line;
  });
  const plane = createPlane(ways, R, globe.surface);
  // the names on the globe sit above it: one the plane crosses steps back
  globe.clearNamesFor(plane.position, R * 0.065);
  const dye = () => {
    const p = palettes[currentTheme()];
    dashes.color.set(p.accent);
    plane.dye(p, currentTheme() === 'dark');
    globe.invalidate();
  };
  dye();
  addEventListener('theme:change', dye);

  // the plane leans with the speed of the scroll and settles as it stops
  let roll = 0;
  let rollTarget = 0;
  // the scroll can go back up: the plane then turns round and flies the leg home
  const about = { angle: 0, back: false };
  let now: Pose = { leg: 0, t: 0 };
  const show = (pose: Pose) => {
    now = pose;
    roll += (rollTarget - roll) * 0.18;
    plane.pose(pose, about.angle, roll);
    trails.forEach((line, k) => line.geometry.setDrawRange(0, k < pose.leg ? SEGMENTS + 1 : k === pose.leg ? Math.floor(pose.t * SEGMENTS) + 1 : 0));
    globe.invalidate();
  };
  const follow = () => {
    const at = lonLatOf(plane.position);
    // follow it round, but keep the globe closer to upright than the plane goes
    globe.lookAt(at.lon, at.lat * 0.7, 0);
  };
  const faceBack = (back: boolean) => {
    if (about.back === back) return;
    about.back = back;
    gsap.to(about, { angle: back ? Math.PI : 0, duration: 0.45, ease: 'sine.inOut', overwrite: true, onUpdate: () => mm && show(now) });
  };
  const rest = () => {
    gsap.killTweensOf(about);
    about.angle = 0;
    about.back = false;
    roll = rollTarget = 0;
    show({ leg: ways.length - 1, t: 1 });
  };

  // ---------- progress → state ----------
  const n = chapters.length;
  const FLY = 0.62; // the first part of each chapter's scroll is the flight, the rest the stay
  let active = -1;
  const setActive = (i: number) => {
    if (i === active) return;
    active = i;
    chapters.forEach((c, k) => c.classList.toggle('is-active', k === i));
    if (count) count.textContent = i < 0 ? 'home' : `${i + 1} of ${n}`;
  };
  const apply = (p: number) => {
    const leg = Math.min(n - 1, Math.floor(p * n));
    const local = p * n - leg;
    // the first part of the chapter flies; then, before the next, it turns to face it
    const last = leg === n - 1;
    show({ leg, t: Math.min(1, local / FLY), turn: last ? 0 : Math.max(0, Math.min(1, (local - FLY - 0.08) / 0.24)) });
    // before the first chapter the globe stays as drawn (or as the visitor left it)
    if (p > 0) follow();
    setActive(p <= 0 ? -1 : leg);
    globe.allowIdle(p <= 0);
  };

  // ---------- the tour: the plane flies the route by itself in the hero ----------
  const root = document.getElementById('globe');
  let tour: ReturnType<typeof gsap.timeline> | undefined;
  let resume: ReturnType<typeof setTimeout> | undefined;
  let held = false;
  let onScreen = true;
  const mayTour = () => !mm && !held && onScreen && motionOn();
  const makeTour = () => {
    const tl = gsap.timeline({ repeat: -1 });
    ways.forEach((_, leg) => {
      const at = { t: 0, turn: 0 };
      const step = () => {
        show({ leg, t: at.t, turn: at.turn });
        follow();
      };
      // a gentle run-up and roll-out, a steady cruise; then a pause, and the turn
      tl.fromTo(at, { t: 0, turn: 0 }, { t: 1, duration: 2.8 + plane.angles[leg] * 1.9, ease: 'sine.inOut', immediateRender: false, onUpdate: step }, '+=0.35');
      tl.fromTo(at, { turn: 0 }, { turn: 1, duration: 0.8, ease: 'none', immediateRender: false, onUpdate: step }, '+=0.5');
    });
    return tl;
  };
  function planTour(wait: number) {
    clearTimeout(resume);
    globe.allowIdle(false);
    if (!mayTour()) return;
    resume = setTimeout(() => {
      if (!mayTour()) return;
      rollTarget = 0;
      if (tour) tour.play();
      else tour = makeTour();
    }, wait);
  }
  function holdTour() {
    clearTimeout(resume);
    tour?.pause();
  }
  /** the tour is over: the plane belongs to the scroll, or goes home */
  function endTour() {
    clearTimeout(resume);
    tour?.kill();
    tour = undefined;
  }
  if (root) {
    const hold = () => {
      held = true;
      holdTour();
    };
    const release = (wait: number) => () => {
      held = root.matches(':focus-within');
      planTour(wait);
    };
    root.addEventListener('pointerenter', hold);
    root.addEventListener('pointerdown', hold);
    root.addEventListener('focusin', hold);
    root.addEventListener('pointerleave', release(1800));
    root.addEventListener('focusout', () => setTimeout(release(1800)));
    new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) planTour(300);
      else holdTour();
    }).observe(root);
  }
  addEventListener('motion:change', () => {
    if (motionOn()) planTour(200);
    else {
      endTour();
      if (!mm) rest();
    }
  });

  // ---------- scrub, only where the globe is held ----------
  let mm: ReturnType<typeof gsap.matchMedia> | undefined;
  const start = () => {
    if (mm) return;
    endTour();
    mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      journey?.classList.add('flight-live');
      const proxy = { p: 0 };
      apply(0);
      const tween = gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: () => apply(proxy.p),
        scrollTrigger: {
          trigger: list,
          start: 'top 62%',
          end: 'bottom 62%',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            rollTarget = Math.max(-1, Math.min(1, self.getVelocity() / 2500)) * -0.35;
            faceBack(self.direction < 0);
          },
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        journey?.classList.remove('flight-live');
        setActive(-1);
        rest();
      };
    });
  };
  const stop = () => {
    mm?.revert();
    mm = undefined;
    const home = route.find((s) => s.home);
    if (home) globe.lookAt(home.lon, home.lat, 0);
    planTour(1500);
  };
  rest();
  planTour(1200);
  return { start, stop };
}
