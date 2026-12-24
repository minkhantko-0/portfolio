/** [data-magnet]: the main buttons lean a few pixels toward the pointer. Mouse only. */
const PULL = 0.22;

export function initMagnets() {
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-magnet]').forEach((el) => {
    let box: DOMRect | undefined;
    el.addEventListener('pointerenter', () => {
      box = el.getBoundingClientRect();
      el.style.transition = '';
    });
    el.addEventListener('pointermove', (e) => {
      if (!box) return;
      const x = (e.clientX - box.left - box.width / 2) * PULL;
      const y = (e.clientY - box.top - box.height / 2) * PULL;
      el.style.translate = `${Math.max(-8, Math.min(8, x)).toFixed(1)}px ${Math.max(-6, Math.min(6, y)).toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => {
      box = undefined;
      el.animate([{ translate: el.style.translate || '0 0' }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
      el.style.translate = '';
    });
  });
}
