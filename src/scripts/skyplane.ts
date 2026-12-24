/**
 * A paper plane that flies down the page with the reader: down one margin,
 * across the gap above the next section (with a loop now and then), down the
 * other margin, and in to land at the postcard. It lives in a layer behind the
 * content and never crosses text. On screens with no margins to speak of, the
 * side runs are off the edge and only the crossings show.
 *
 * The path is a list of points measured from the page, rebuilt when the page
 * changes size. Scrolling sets how far along the plane should be; the plane
 * flies there at its own pace, trailing a short dashed line, and turns round
 * when the reader goes back up.
 */
import { motionOn } from './motion';

const NS = 'http://www.w3.org/2000/svg';
const TAIL = 170;

type Point = { x: number; y: number; at: number };

export function initSkyplane() {
  const main = document.getElementById('content');
  const sections = Array.from(main?.querySelectorAll<HTMLElement>(':scope > section') ?? []);
  // the home page only: the other pages are short
  if (!main || sections.length < 4 || !('ResizeObserver' in window)) return;

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'sky');
  svg.setAttribute('aria-hidden', 'true');
  const trail = document.createElementNS(NS, 'path');
  trail.setAttribute('class', 'sky-trail');
  const plane = document.createElementNS(NS, 'path');
  plane.setAttribute('class', 'sky-plane');
  // nose along +x
  plane.setAttribute('d', 'M20 0 L-14 -13 L-7 0 L-14 13 Z M20 0 L-7 0');
  svg.append(trail, plane);
  main.append(svg);

  let points: Point[] = [];
  let total = 0;

  // ---------- the path ----------
  const build = () => {
    points = [];
    total = 0;
    const top = main.getBoundingClientRect().top;
    const width = main.clientWidth;
    const add = (x: number, y: number) => {
      const last = points[points.length - 1];
      if (last) total += Math.hypot(x - last.x, y - last.y);
      points.push({ x, y, at: total });
    };
    const curve = (x1: number, y1: number, x2: number, y2: number, x: number, y: number, steps = 24) => {
      const from = points[points.length - 1];
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        add(
          u * u * u * from.x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
          u * u * u * from.y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y
        );
      }
    };
    const loop = (radius: number, dir: number) => {
      const from = points[points.length - 1];
      for (let i = 1; i <= 30; i++) {
        const a = (i / 30) * Math.PI * 2;
        add(from.x + dir * Math.sin(a) * radius, from.y - (1 - Math.cos(a)) * radius);
      }
    };

    const inner = sections[0].getBoundingClientRect().width - 48;
    const margin = (width - inner) / 2;
    const side = margin >= 60 ? margin / 2 : -40;
    const xOf = (right: boolean) => (right ? width - side : side);

    // the clear band above each section's heading
    const gaps = sections.slice(1).flatMap((section, i) => {
      const heading = section.querySelector('h2');
      if (!heading) return [];
      const before = sections[i];
      const from = before.getBoundingClientRect().bottom - parseFloat(getComputedStyle(before).paddingBottom) - top;
      const to = heading.getBoundingClientRect().top - top;
      return to - from >= 48 ? [{ y: (from + to) / 2, room: to - from }] : [];
    });
    if (!gaps.length) return;

    let right = true;
    add(width + 60, gaps[0].y - 90);
    curve(width, gaps[0].y - 90, xOf(true), gaps[0].y - 80, xOf(true), gaps[0].y - 40);
    gaps.forEach(({ y, room }, i) => {
      const dir = right ? -1 : 1;
      const x0 = xOf(right);
      const x1 = xOf(!right);
      const bend = Math.min(70, room / 2);
      // down the margin with a slow sway, then lean into the crossing
      const from = points[points.length - 1];
      const run = y - bend - from.y;
      if (run > 0) {
        const n = Math.max(1, Math.round(run / 500));
        for (let k = 1; k <= n; k++) {
          const sway = (k % 2 ? 1 : -1) * Math.min(16, Math.max(0, side) * 0.35);
          const y0 = from.y + (run * (k - 1)) / n;
          const y1 = from.y + (run * k) / n;
          curve(x0 + sway, y0 + (y1 - y0) / 3, x0 + sway, y1 - (y1 - y0) / 3, x0, y1, 30);
        }
      }
      curve(x0, y, x0, y, x0 + dir * 90, y);
      const radius = Math.min(26, room / 2 - 12);
      if (i % 2 === 0 && radius >= 16) {
        const mid = x0 + (x1 - x0) * 0.62;
        curve(x0 + (mid - x0) * 0.4, y - 8, mid - dir * 60, y + radius, mid, y + radius, 40);
        loop(radius, dir);
        curve(mid + dir * 60, y + radius, x1 - dir * 160, y, x1 - dir * 90, y, 30);
      } else {
        curve(x0 + (x1 - x0) * 0.35, y - 16, x0 + (x1 - x0) * 0.65, y + 16, x1 - dir * 90, y, 60);
      }
      if (i < gaps.length - 1) curve(x1, y, x1, y, x1, y + bend);
      right = !right;
    });
  };

  const at = (length: number): Point & { angle: number } => {
    const l = Math.max(0, Math.min(total, length));
    let lo = 0;
    let hi = points.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid].at <= l) lo = mid;
      else hi = mid;
    }
    const a = points[lo];
    const b = points[hi];
    const t = b.at > a.at ? (l - a.at) / (b.at - a.at) : 0;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, at: l, angle: Math.atan2(b.y - a.y, b.x - a.x) };
  };

  /** how far along the plane should be for where the page is scrolled to */
  const goal = () => {
    const line = innerHeight * 0.55 - main.getBoundingClientRect().top;
    // the page's last screen never brings the last gap up to the line
    const end = document.documentElement.scrollHeight - innerHeight;
    if (scrollY >= end - 4) return total;
    let found = 0;
    for (const p of points) {
      if (p.y <= line) found = p.at;
      else if (p.y > line + 80) break;
    }
    return found;
  };

  // ---------- the flight ----------
  let here = 0;
  let want = 0;
  let tail = TAIL;
  let turn = 0; // 0 flying on, π flying back
  let raf = 0;
  let last = 0;
  const draw = () => {
    const p = at(here);
    plane.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(((p.angle + turn) * 180) / Math.PI).toFixed(1)})`);
    const from = Math.max(0, Math.min(here, here - tail));
    const to = Math.min(total, Math.max(here, here - tail));
    let d = '';
    for (let l = from; l < to; l += 6) {
      const q = at(l);
      d += `${d ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    }
    trail.setAttribute('d', d || 'M0 0');
    // the dashes stay where they were drawn while the line's start moves on
    trail.style.strokeDashoffset = String(from % 14);
  };
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const gap = want - here;
    // a steady pace over a crossing, quicker when the reader is far ahead
    const pace = Math.max(420, Math.abs(gap) * 2.4) * dt;
    here = Math.abs(gap) <= pace ? want : here + Math.sign(gap) * pace;
    const back = gap < -1;
    const ease = 1 - Math.exp(-dt * 9);
    if (Math.abs(gap) > 1) {
      turn += ((back ? Math.PI : 0) - turn) * ease;
      tail += ((back ? -TAIL : TAIL) - tail) * ease;
    }
    draw();
    if (here !== want) ask();
  };
  const ask = () => {
    if (raf || document.hidden || !motionOn() || !points.length) return;
    raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    want = goal();
    if (!raf) last = performance.now();
    ask();
  };
  const settle = () => {
    build();
    if (!points.length) return;
    here = want = goal();
    draw();
  };

  let timer: ReturnType<typeof setTimeout>;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(settle, 180);
  }).observe(main);
  addEventListener('scroll', wake, { passive: true });
  addEventListener('motion:change', wake);
  document.addEventListener('visibilitychange', wake);
}
