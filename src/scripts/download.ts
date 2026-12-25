/**
 * "CV", on the dock and on the postcard. The browser does the downloading;
 * this says that it has started, the way "Copy" does (contact.ts): the icon
 * turns into a tick for a few seconds, the status line beside it says so, and
 * a sheet of paper leaves for the top right corner of the window, which is
 * where a browser keeps what it has downloaded.
 */
const NS = 'http://www.w3.org/2000/svg';

function sendSheet(from: DOMRect) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sheet = document.createElementNS(NS, 'svg');
  sheet.setAttribute('class', 'sent-sheet');
  sheet.setAttribute('viewBox', '0 0 24 30');
  sheet.setAttribute('aria-hidden', 'true');
  const add = (cls: string, d: string) => {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('class', cls);
    path.setAttribute('d', d);
    sheet.append(path);
  };
  add('page', 'M3 2H15L21 8V28H3Z');
  add('page', 'M15 2V8H21');
  add('ruled', 'M7 13H17M7 17.500H17M7 22H13');
  const x = from.left + from.width / 2 - 15;
  const y = from.top - 10;
  sheet.style.left = `${x}px`;
  sheet.style.top = `${y}px`;
  document.body.append(sheet);
  const dx = innerWidth - x - 56;
  const dy = -(y - 18);
  sheet
    .animate(
      [
        { transform: 'translate(0, 14px) rotate(-8deg) scale(0.4)', opacity: 0 },
        { transform: 'translate(0, -26px) rotate(5deg) scale(1)', opacity: 1, offset: 0.16 },
        { transform: 'translate(6px, -32px) rotate(-4deg) scale(1)', opacity: 1, offset: 0.34 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.5 - 40}px) rotate(14deg) scale(0.9)`, opacity: 1, offset: 0.72 },
        { transform: `translate(${dx}px, ${dy}px) rotate(24deg) scale(0.4)`, opacity: 0 },
      ],
      { duration: 1500, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' }
    )
    .finished.finally(() => sheet.remove());
}

export function initDownloads() {
  document.querySelectorAll<HTMLAnchorElement>('a[data-cv]').forEach((link) => {
    // the status line of the block the link is in: the postcard's own, or the dock's
    const status = link.closest('section')?.querySelector<HTMLElement>('[data-cv-status], [data-copy-status]');
    let timer: ReturnType<typeof setTimeout>;
    link.addEventListener('click', () => {
      clearTimeout(timer);
      link.classList.remove('is-done');
      void link.offsetWidth; // so the tick pops again on a second press
      link.classList.add('is-done');
      if (status) {
        // emptied first, so a second press is announced again
        status.textContent = '';
        requestAnimationFrame(() => (status.textContent = 'CV download started.'));
      }
      sendSheet(link.getBoundingClientRect());
      timer = setTimeout(() => {
        link.classList.remove('is-done');
        if (status?.textContent === 'CV download started.') status.textContent = '';
      }, 4000);
    });
  });
}
