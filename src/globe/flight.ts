/**
 * The paper plane on the globe. In the hero it tours the route by itself, leg
 * after leg, the globe turning under it; a hand on the globe (or focus, or the
 * pause button) stops it, and it carries on a moment after.
 *
 * For visitors who press "Fly the route" (Experience.astro) the scroll flies it
 * instead, as the chapters pass. One GSAP timeline, scrubbed by the chapters' scroll
 * position, owns everything: the globe turns to follow the plane, the leg's
 * dashed trail draws in behind it, the chapter it lands at is lit, the count
 * under the globe reads "3 of 7". Native scroll; the scrollbar tells the
 * truth; nothing is captured.
 *
 * The scrubbed flight runs only where the globe is held beside the chapters
 * (wide screens). Paused, the whole route is drawn and the plane is at home.
 */
import {
  BufferGeometry,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Vector3,
} from 'three';
import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger';
import type { GlobeHandle } from './scene';
import { route } from '../data/route';
import { palettes, currentTheme } from './palette';
import { motionOn } from '../scripts/motion';

const SEGMENTS = 72;

/** the stops in flying order: home first and last */
function legs() {
  const home = route.find((s) => s.home) ?? route[route.length - 1];
  const stops = route.filter((s) => s !== home);
  const order = [home, ...stops, home];
  return order.slice(1).map((to, i) => ({ from: order[i], to }));
}

/** a great-circle arc from a to b on the unit sphere, lifted in the middle like a flight */
function arc(a: Vector3, b: Vector3, radius: number, lift: number) {
  const ua = a.clone().normalize();
  const ub = b.clone().normalize();
  const angle = ua.angleTo(ub);
  const pts: Vector3[] = [];
  const tmp = new Vector3();
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    // slerp
    if (angle < 1e-4) tmp.copy(ua);
    else tmp.copy(ua).multiplyScalar(Math.sin((1 - t) * angle) / Math.sin(angle)).addScaledVector(ub, Math.sin(t * angle) / Math.sin(angle));
    const h = 1 + lift * Math.sin(Math.PI * t) * Math.min(1, angle / 1.2);
    pts.push(tmp.clone().multiplyScalar(radius * h));
  }
  return { pts, angle };
}

/** a paper plane, nose along +z, folded keel below */
function paperPlane(size: number) {
  const g = new Group();
  const n = [0, 0, size * 0.6];
  const l = [-size * 0.38, size * 0.08, -size * 0.4];
  const r = [size * 0.38, size * 0.08, -size * 0.4];
  const c = [0, -size * 0.04, -size * 0.38];
  const k = [0, -size * 0.22, -size * 0.3];
  const body = new BufferGeometry();
  body.setAttribute('position', new Float32BufferAttribute([...n, ...l, ...c, ...n, ...c, ...r, ...n, ...c, ...k], 3));
  body.computeVertexNormals();
  const paper = new MeshBasicMaterial({ side: DoubleSide });
  const ink = new LineBasicMaterial();
  g.add(new Mesh(body, paper), new LineSegments(new EdgesGeometry(body, 10), ink));
  return { plane: g, paper, ink };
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
  /** the route is open and the globe is beside it: fly with the scroll */
  start(): void;
  /** the route is closed: every leg drawn, the plane at home */
  stop(): void;
}

export function createFlight(globe: GlobeHandle, gsap: typeof Gsap, ScrollTrigger: typeof ST): Flight | undefined {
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
  const trails: { line: Line; total: number }[] = [];
  const paths: Vector3[][] = [];
  for (const { from, to } of legs()) {
    const a = globe.point(from.lon, from.lat);
    const b = globe.point(to.lon, to.lat);
    const { pts } = arc(a, b, R, 0.16);
    paths.push(pts);
    // the trail hugs the surface; the plane flies above it
    const ground = arc(a, b, R, 0).pts.map((p) => p.multiplyScalar(1.004));
    const geometry = new BufferGeometry().setFromPoints(ground);
    const line = new Line(geometry, dashes);
    line.computeLineDistances();
    line.geometry.setDrawRange(0, 0);
    rig.add(line);
    trails.push({ line, total: ground.length });
  }
  const { plane, paper, ink } = paperPlane(R * 0.17);
  rig.add(plane);
  const dye = () => {
    const p = palettes[currentTheme()];
    dashes.color.set(p.accent);
    // solid ink with pale folds, so it stands out from the drawn countries
    paper.color.set(p.ink);
    ink.color.set(p.sea);
    globe.invalidate();
  };
  dye();
  addEventListener('theme:change', dye);

  const forward = new Vector3();
  const up = new Vector3();
  // the plane banks with the speed of the scroll and settles as it stops
  let roll = 0;
  let rollTarget = 0;
  const placePlane = (leg: number, t: number, follow: boolean) => {
    const pts = paths[leg];
    const i = Math.min(SEGMENTS - 1, Math.floor(t * SEGMENTS));
    const f = t * SEGMENTS - i;
    plane.position.lerpVectors(pts[i], pts[i + 1], f);
    forward.subVectors(pts[Math.min(SEGMENTS, i + 1)], pts[i]).add(plane.position);
    up.copy(plane.position).normalize();
    plane.up.copy(up);
    plane.lookAt(forward);
    roll += (rollTarget - roll) * 0.18;
    plane.rotateZ(roll);
    if (!follow) return;
    const at = lonLatOf(plane.position);
    globe.lookAt(at.lon, at.lat, 0);
  };
  const rest = () => {
    trails.forEach(({ line, total }) => line.geometry.setDrawRange(0, total));
    const last = paths[paths.length - 1];
    plane.position.copy(last[SEGMENTS]);
    forward.subVectors(last[SEGMENTS], last[SEGMENTS - 1]).add(plane.position);
    up.copy(plane.position).normalize();
    plane.up.copy(up);
    plane.lookAt(forward);
    globe.invalidate();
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
    const t = Math.min(1, local / FLY);
    for (let k = 0; k < trails.length; k++) {
      const { line, total } = trails[k];
      line.geometry.setDrawRange(0, k < leg ? total : k === leg ? Math.round(t * total) : 0);
    }
    // before the first chapter the globe stays as drawn (or as the visitor left it)
    placePlane(leg, t, p > 0);
    setActive(p <= 0 ? -1 : leg);
    globe.allowIdle(p <= 0);
    globe.invalidate();
  };

  // ---------- the tour: the plane flies the route by itself in the hero ----------
  const root = document.getElementById('globe');
  let tour: ReturnType<typeof gsap.timeline> | undefined;
  let resume: ReturnType<typeof setTimeout> | undefined;
  let held = false;
  let onScreen = true;
  const mayTour = () => !mm && !held && onScreen && motionOn();
  const flyLeg = (leg: number, t: number) => {
    trails.forEach(({ line, total }, k) => line.geometry.setDrawRange(0, k < leg ? total : k === leg ? Math.round(t * total) : 0));
    placePlane(leg, t, false);
    const at = lonLatOf(plane.position);
    // follow it round, but keep the globe closer to upright than the plane goes
    globe.lookAt(at.lon, at.lat * 0.6, 0);
  };
  const makeTour = () => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    paths.forEach((pts, leg) => {
      const at = { t: 0 };
      const seconds = 2.2 + pts[0].angleTo(pts[SEGMENTS]) * 1.9;
      tl.fromTo(at, { t: 0 }, { t: 1, duration: seconds, ease: 'sine.inOut', immediateRender: false, onUpdate: () => flyLeg(leg, at.t) }, '+=0.7');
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
            rollTarget = Math.max(-1, Math.min(1, self.getVelocity() / 2500)) * -0.45;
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
    ScrollTrigger.refresh();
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
