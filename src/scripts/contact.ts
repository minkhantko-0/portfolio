/**
 * "Copy email". The address is read from the mail link when pressed, because
 * Cloudflare hides it in the served HTML and restores it on load. If the
 * clipboard is refused, the printed address is selected and the status says so.
 */
export function initContact() {
  const button = document.querySelector<HTMLButtonElement>('[data-copy-email]');
  const link = document.querySelector<HTMLAnchorElement>('[data-email-link]');
  const printed = document.querySelector<HTMLElement>('[data-email-text]');
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  if (!button || !link || !printed || !status) return;
  let timer: ReturnType<typeof setTimeout>;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    // emptied first, so a second press is announced again
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(decodeURIComponent(link.href.replace(/^mailto:/, '')));
      status.textContent = 'Email address copied.';
      timer = setTimeout(() => (status.textContent = ''), 4000);
    } catch {
      getSelection()?.selectAllChildren(printed);
      status.textContent = 'Your browser blocked copying. The address is selected, so you can copy it yourself.';
    }
  });
}
