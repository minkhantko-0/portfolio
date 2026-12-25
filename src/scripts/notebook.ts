/**
 * The notebook on the desk (Desk.astro). It lies shut until the reader gets
 * to it; then the cover swings open, the steps on the right page come up one
 * after another, and the pen writes the greeting and draws the stroke under
 * it before going back to where it lay.
 *
 * Everything it hides, it hides with its own classes, so a visitor without
 * this script, or with reduced motion, simply finds the notebook open.
 */

const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/** call `step` with 0…1 on every frame for `ms` */
const run = (ms: number, step: (p: number) => void) =>
  new Promise<void>((resolve) => {
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / ms));
      step(p);
      if (p < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function initNotebook() {
  const book = document.querySelector<HTMLElement>('[data-notebook]');
  if (!book || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // already on screen (a reload half way down the page): it lies open, no theatre
  if (book.getBoundingClientRect().top < innerHeight * 0.9) return;

  const leaf = book.querySelector<HTMLElement>('.nb-leaf-left');
  const steps = book.querySelector<HTMLElement>('.nb-steps');
  const pen = book.querySelector<HTMLElement>('.desk-pen');
  const hello = book.querySelector<HTMLElement>('[data-nb-hello]');
  const squiggle = book.querySelector<HTMLElement>('.nb-squiggle');
  const stroke = squiggle?.querySelector<SVGPathElement>('path');
  const wide = matchMedia('(min-width: 768px)');

  book.classList.add('is-waiting', 'is-unwritten');
  steps?.classList.add('is-waiting');

  /** the greeting is on the page, however the writing went */
  const written = () => {
    book.classList.remove('is-unwritten');
    book.style.removeProperty('--ink');
    book.style.removeProperty('--line');
  };

  const write = async () => {
    if (!pen || !hello) return written();
    try {
      // everything is measured in the notebook's own box. The pen is steered
      // by its point: that is where its transform turns, and where --dx / --dy carry it
      const b = book.getBoundingClientRect();
      const t = hello.getBoundingClientRect();
      const restX = pen.offsetLeft + pen.offsetWidth * 0.014;
      const restY = pen.offsetTop + pen.offsetHeight / 2;
      // lying across the corner, and held: the barrel leans back toward the
      // hand, which is at the foot of the page
      const REST_A = -26;
      const HOLD_A = 36;
      const place = (x: number, y: number, a: number) => {
        pen.style.setProperty('--dx', `${(x - restX).toFixed(1)}px`);
        pen.style.setProperty('--dy', `${(y - restY).toFixed(1)}px`);
        pen.style.setProperty('--pen-a', `${a.toFixed(1)}deg`);
      };
      const left = t.left - b.left;
      const base = t.top - b.top + t.height * 0.7;
      const tall = t.height * 0.2;
      const letters = (hello.textContent || '').length;

      pen.classList.add('is-busy', 'is-writing');
      // over to the top of the left page, lifted off the paper on the way
      await run(620, (p) => {
        const e = easeInOut(p);
        place(restX + (left - restX) * e, restY + (base - restY) * e - Math.sin(p * Math.PI) * 26, REST_A + (HOLD_A - REST_A) * e);
      });
      // the line: the ink appears where the point has been, and the point
      // goes up and down once or so for every letter
      await run(Math.max(900, letters * 78), (p) => {
        const beat = p * letters * 2.2;
        book.style.setProperty('--ink', p.toFixed(3));
        place(left + t.width * p, base - Math.abs(Math.sin(beat)) * tall, HOLD_A + Math.sin(beat * 0.5) * 4);
      });
      book.style.setProperty('--ink', '1');

      if (squiggle && stroke) {
        const q = squiggle.getBoundingClientRect();
        const box = stroke.ownerSVGElement?.viewBox.baseVal;
        const len = stroke.getTotalLength();
        const at = (p: number) => {
          const pt = stroke.getPointAtLength(len * p);
          return {
            x: q.left - b.left + (pt.x / (box?.width || 200)) * q.width,
            y: q.top - b.top + (pt.y / (box?.height || 12)) * q.height,
          };
        };
        const from = { x: left + t.width, y: base };
        const to = at(0);
        // back to the start of the line, off the paper
        await run(260, (p) => {
          const e = easeInOut(p);
          place(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e - Math.sin(p * Math.PI) * 9, HOLD_A);
        });
        // and one stroke under it
        await run(480, (p) => {
          const e = easeInOut(p);
          const pt = at(e);
          book.style.setProperty('--line', e.toFixed(3));
          place(pt.x, pt.y, HOLD_A - e * 7);
        });
      }
      written();
      await wait(140);
    } finally {
      written();
      // and home again, by the stylesheet's own easing
      pen.classList.remove('is-busy', 'is-writing');
      pen.classList.add('is-returning');
      pen.style.removeProperty('--dx');
      pen.style.removeProperty('--dy');
      pen.style.removeProperty('--pen-a');
      setTimeout(() => pen.classList.remove('is-returning'), 800);
    }
  };

  const open = () => {
    // the steps wait for the cover to clear the page they are on
    steps?.style.setProperty('--nb-wait', wide.matches ? '560ms' : '120ms');
    steps?.classList.remove('is-waiting');
    book.classList.replace('is-waiting', 'is-opening');
    let opened = false;
    const done = () => {
      if (opened) return;
      opened = true;
      book.classList.remove('is-opening');
      // the pen slides in first (desk.css), then picks itself up
      setTimeout(() => void write(), 460);
    };
    if (wide.matches && leaf) {
      leaf.addEventListener('transitionend', (e) => {
        if (e.target === leaf && e.propertyName === 'transform') done();
      });
      // the cover's turn takes 1150ms; this covers a turn that never reports its end
      setTimeout(done, 1500);
    } else {
      done();
    }
  };

  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      open();
    },
    // once a good strip of it is up from the foot of the screen
    { rootMargin: '0px 0px -24% 0px' }
  );
  io.observe(book);

  // a page printed before the reader got this far still shows the notebook open
  addEventListener('beforeprint', () => {
    if (!book.classList.contains('is-waiting')) return;
    io.disconnect();
    book.classList.remove('is-waiting');
    steps?.classList.remove('is-waiting');
    written();
  });
}
