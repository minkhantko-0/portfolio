/**
 * One switch for everything that moves by itself (the plane on the globe, the
 * plane down the page). The choice is kept; the pieces listen for
 * `motion:change` and ask motionOn().
 */
const root = document.documentElement;
export const motionOn = () => root.dataset.motion !== 'off';

export function initMotionToggle() {
  const button = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  const label = button?.querySelector<HTMLElement>('[data-motion-label]');
  const apply = (on: boolean) => {
    if (on) delete root.dataset.motion;
    else root.dataset.motion = 'off';
    dispatchEvent(new CustomEvent('motion:change'));
  };
  let saved: string | null = null;
  try {
    saved = localStorage.getItem('motion');
  } catch {
    // private mode: everything moves
  }
  if (saved === 'off') apply(false);
  if (!button || !label) return;
  const name = () => (label.textContent = motionOn() ? 'Pause the plane' : 'Start the plane');
  name();
  button.addEventListener('click', () => {
    const on = !motionOn();
    try {
      localStorage.setItem('motion', on ? 'on' : 'off');
    } catch {
      // the choice lasts for this page
    }
    apply(on);
    name();
  });
}
