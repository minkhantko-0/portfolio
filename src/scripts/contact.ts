/**
 * "Copy" on the postcard. The address is read from the mail link when pressed,
 * because Cloudflare hides it in the served HTML and restores it on load. If
 * the clipboard is refused, the printed address is selected and the status
 * says so. A copied address leaves on a paper plane.
 */
export function initContact() {
  const button = document.querySelector<HTMLButtonElement>('[data-copy-email]');
  const link = document.querySelector<HTMLAnchorElement>('[data-email-link]');
  const printed = document.querySelector<HTMLElement>('[data-email-text]');
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  if (!button || !link || !printed || !status) return;
  let timer: ReturnType<typeof setTimeout>;

  const sendPlane = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const icon = document.querySelector('.mailbar-send .icon');
    if (!icon) return;
    const from = button.getBoundingClientRect();
    const plane = icon.cloneNode(true) as SVGElement;
    plane.setAttribute('class', 'sent-plane');
    plane.style.left = `${from.left + from.width / 2 - 18}px`;
    plane.style.top = `${from.top - 8}px`;
    document.body.append(plane);
    const w = innerWidth - from.left;
    plane
      .animate(
        [
          { transform: 'translate(0, 0) rotate(0deg) scale(0.5)', opacity: 0 },
          { transform: `translate(${w * 0.2}px, -30px) rotate(12deg) scale(1)`, opacity: 1, offset: 0.2 },
          { transform: `translate(${w * 0.5}px, -40px) rotate(24deg) scale(1.1)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${w}px, -${from.top * 0.7 + 60}px) rotate(-8deg) scale(0.7)`, opacity: 0 },
        ],
        { duration: 1500, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' }
      )
      .finished.finally(() => plane.remove());
  };

  button.addEventListener('click', async () => {
    clearTimeout(timer);
    // emptied first, so a second press is announced again
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(decodeURIComponent(link.href.replace(/^mailto:/, '')));
      status.textContent = 'Email address copied.';
      button.classList.add('is-done');
      sendPlane();
      timer = setTimeout(() => {
        status.textContent = '';
        button.classList.remove('is-done');
      }, 4000);
    } catch {
      getSelection()?.selectAllChildren(printed);
      status.textContent = 'Your browser blocked copying. The address is selected, so you can copy it yourself.';
    }
  });
}
