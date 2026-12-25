/**
 * "See the work". The paper plane on the key takes off, banks round, and
 * lands on the first case study, and the page follows it down: one flight,
 * as long as the scroll. A reader who scrolls by hand takes over at once.
 *
 * Reduced motion, and the plane switched off (motion.ts), keep the browser's
 * own jump to #work.
 */
import { motionOn } from './motion';

const NS = 'http://www.w3.org/2000/svg';
/** how many of the plane's last places the dashed line behind it joins */
const TAIL = 26;

const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);

export function initTakeoff() {
  const key = document.querySelector<HTMLAnchorElement>('.dock-main[href="#work"]');
  const heading = document.getElementById('work');
  const card = document.querySelector<HTMLElement>('[data-work-card]');
  const cover = card?.querySelector<HTMLElement>('.work-cover');
  if (!key || !heading || !card || !cover) return;
  let flying = false;

  key.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !motionOn()) return;
    e.preventDefault();
    if (flying) return;
    flying = true;

    const from = scrollY;
    const margin = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    // where the heading is laid out, not where it is drawn: until its section
    // has made its entrance it is drawn a little off its place
    let top = 0;
    for (let el: HTMLElement | null = heading; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
    const to = Math.max(0, Math.min(max, top - margin));
    const dist = Math.abs(to - from);
    const ms = Math.max(1000, Math.min(1700, 780 + dist * 0.5));

    // ---------- the plane, in a sheet over the window ----------
    const sky = document.createElementNS(NS, 'svg');
    sky.setAttribute('class', 'takeoff');
    sky.setAttribute('aria-hidden', 'true');
    const trail = document.createElementNS(NS, 'path');
    trail.setAttribute('class', 'takeoff-trail');
    const plane = document.createElementNS(NS, 'path');
    plane.setAttribute('class', 'takeoff-plane');
    // nose along +x, like the plane that flies down the page (skyplane.ts)
    plane.setAttribute('d', 'M20 0 L-14 -13 L-7 0 L-14 13 Z M20 0 L-7 0');
    sky.append(trail, plane);
    document.body.append(sky);

    // it leaves from the icon on the key, which stays empty until it has landed
    const icon = key.querySelector('.icon')?.getBoundingClientRect() ?? key.getBoundingClientRect();
    const start = { x: icon.left + icon.width / 2, y: icon.top + icon.height / 2 };
    key.classList.add('is-away');

    const vw = innerWidth;
    const vh = innerHeight;
    // out to the right and up, then round and down onto the card from above
    const c1 = { x: start.x + Math.min(380, vw * 0.3 + 90), y: start.y - 70 };
    const swing = { x: Math.min(420, vw * 0.32 + 80), y: Math.min(300, vh * 0.34) };
    /** where on the window the card's window will be once the page has stopped */
    const landing = () => {
      const r = cover.getBoundingClientRect();
      const left = to - scrollY;
      return { x: r.left + r.width * 0.5, y: r.top - left + r.height * 0.45 };
    };
    const at = (u: number) => {
      const end = landing();
      const c2 = { x: end.x + swing.x, y: end.y - swing.y };
      const v = 1 - u;
      return {
        x: v * v * v * start.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * end.x,
        y: v * v * v * start.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * end.y,
      };
    };

    // ---------- the reader takes over ----------
    let own = false;
    const signs = ['wheel', 'touchstart', 'keydown'] as const;
    const take = () => (own = true);
    signs.forEach((ev) => addEventListener(ev, take, { passive: true, once: true }));

    const done = (landed: boolean) => {
      signs.forEach((ev) => removeEventListener(ev, take));
      key.classList.remove('is-away');
      flying = false;
      if (!landed) return sky.remove();
      // the card takes the landing, and the plane is folded away into it
      card.classList.add('is-landed');
      setTimeout(() => card.classList.remove('is-landed'), 900);
      plane.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });
      trail.animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }).finished.finally(() => sky.remove());
      // what following the link would have done: the address, and where Tab goes next
      history.pushState(null, '', '#work');
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    };

    const tail: { x: number; y: number }[] = [];
    let last = start;
    let angle = -0.2;
    const t0 = performance.now();
    const frame = (now: number) => {
      if (own) return done(false);
      const p = Math.min(1, (now - t0) / ms);
      scrollTo({ top: from + (to - from) * easeInOut(p), behavior: 'instant' });
      // the plane is a little ahead of the page all the way, and touches down as it stops
      const here = at(easeInOut(Math.min(1, p * 1.04)));
      if (Math.hypot(here.x - last.x, here.y - last.y) > 0.5) angle = Math.atan2(here.y - last.y, here.x - last.x);
      last = here;
      // small as it leaves the key, full size in the air, smaller again coming in
      const size = 0.55 + 0.75 * Math.sin(Math.PI * easeOut(p)) + 0.3 * (1 - p);
      plane.setAttribute('transform', `translate(${here.x.toFixed(1)} ${here.y.toFixed(1)}) rotate(${((angle * 180) / Math.PI).toFixed(1)}) scale(${size.toFixed(2)})`);
      tail.push(here);
      if (tail.length > TAIL) tail.shift();
      trail.setAttribute('d', tail.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(''));
      if (p < 1) requestAnimationFrame(frame);
      else done(true);
    };
    requestAnimationFrame(frame);
  });
}
