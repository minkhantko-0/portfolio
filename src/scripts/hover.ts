/**
 * What answers the pointer and is not a tilt (tilt.ts) or a pull (magnet.ts):
 * the hero's stars drift against the pointer, and one patch of tone follows
 * it along the dock. Mouse only; the touch layouts keep their own states.
 */
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** the sky behind the first screen: --px / --py run -1..1 across it (spread.css) */
function initHeroSky() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero || reduced()) return;
  let raf = 0;
  let x = 0;
  let y = 0;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      hero.style.setProperty('--px', x.toFixed(3));
      hero.style.setProperty('--py', y.toFixed(3));
    });
  });
}

/** the dock: the tone under an item slides to the next one instead of blinking */
function initDockPill() {
  const dock = document.querySelector<HTMLElement>('.dock');
  if (!dock) return;
  const pill = document.createElement('span');
  pill.className = 'dock-pill';
  pill.setAttribute('aria-hidden', 'true');
  dock.prepend(pill);
  dock.classList.add('has-pill');
  const put = (item: HTMLElement) => {
    pill.style.setProperty('--x', `${item.offsetLeft}px`);
    pill.style.setProperty('--y', `${item.offsetTop}px`);
    pill.style.setProperty('--w', `${item.offsetWidth}px`);
    pill.style.setProperty('--h', `${item.offsetHeight}px`);
  };
  dock.querySelectorAll<HTMLElement>('.dock-item').forEach((item) =>
    item.addEventListener('pointerenter', () => {
      if (dock.classList.contains('is-roaming')) return put(item);
      // the first one appears in place; only the next ones slide
      pill.style.transition = 'none';
      put(item);
      void pill.offsetWidth;
      pill.style.transition = '';
      dock.classList.add('is-roaming');
    })
  );
  dock.addEventListener('pointerleave', () => dock.classList.remove('is-roaming'));
  // the main key is not an item: the patch waits where it was
  dock.querySelector('.dock-main')?.addEventListener('pointerenter', () => dock.classList.remove('is-roaming'));
}

/**
 * Selected work: a card's window leans toward the pointer and a light crosses
 * its glass (work.css reads --rx / --ry / --gx / --gy). The link covers the
 * whole card, so the card is what hears the pointer, not the window.
 */
function initWorkCards() {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-work-card]'));
  if (!cards.length) return;
  const still = reduced();

  cards.forEach((card) => {
    const cover = card.querySelector<HTMLElement>('.work-cover');
    if (!cover) return;
    const max = card.matches(':first-child') ? 3 : 4.5;
    let raf = 0;
    let last: PointerEvent | undefined;
    const paint = () => {
      raf = 0;
      if (!last) return;
      const r = cover.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (last.clientX - r.left) / r.width));
      const py = Math.max(0, Math.min(1, (last.clientY - r.top) / r.height));
      if (!still) {
        cover.style.setProperty('--rx', `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
        cover.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
      }
      cover.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      cover.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    };
    card.addEventListener('pointerenter', () => card.classList.add('is-hover'));
    card.addEventListener('pointermove', (e) => {
      last = e;
      if (!raf) raf = requestAnimationFrame(paint);
    });
    card.addEventListener('pointerleave', () => {
      last = undefined;
      card.classList.remove('is-hover');
      cover.style.setProperty('--rx', '0deg');
      cover.style.setProperty('--ry', '0deg');
    });
  });
}

export function initHover() {
  if (!fine()) return;
  initHeroSky();
  initDockPill();
  initWorkCards();
}
