/**
 * Getting the page ready for a note's screenshot. The clicked element was in sight when it was
 * clicked, so the page moves only when that shows more of its block, and never so the element ends
 * up under something pinned on top of it, like a fixed header. Moving the page starts transitions
 * (a hover style ending as the element slides out from under the mouse, a reveal as something comes
 * into view), so the screenshot waits for those to end: taken mid-transition, the element can come
 * out faded or blank. All scrolling is instant, whatever `scroll-behavior` the site sets.
 */

/** How long a screenshot waits at most for the element's transitions to end. */
const SETTLE_MS = 700;

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const frames = async (n: number) => {
  for (let i = 0; i < n; i++) await nextFrame();
};

const inView = (r: DOMRect) => r.width > 0 && r.height > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;

/** Nothing pinned on top of the element's middle. Pointer's own UI is hidden by then, so it doesn't count. */
function uncovered(el: Element): boolean {
  const r = el.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return !hit || el.contains(hit) || hit.contains(el);
}

/** Waits, up to SETTLE_MS, for the transitions and animations on the block or around it to end; endless ones don't count. */
async function settle(block: Element) {
  const running = document.getAnimations().filter((a) => {
    const target = (a.effect as KeyframeEffect | null)?.target;
    const endless = a.effect?.getTiming().iterations === Infinity;
    return a.playState === 'running' && !endless && target instanceof Element && (block.contains(target) || target.contains(block));
  });
  if (!running.length) return;
  await Promise.race([Promise.allSettled(running.map((a) => a.finished)), new Promise((r) => setTimeout(r, SETTLE_MS))]);
}

/**
 * Shows as much of the block as fits, with the element in sight and uncovered, and lets the page
 * settle. The caller puts the scroll back afterwards.
 */
export async function frameForCapture(target: Element, block: Element): Promise<void> {
  const clickedAt = { left: window.scrollX, top: window.scrollY };
  if (!inView(block.getBoundingClientRect()) || !inView(target.getBoundingClientRect())) {
    block.scrollIntoView({ block: 'start', behavior: 'instant' });
    window.scrollBy({ top: -16, behavior: 'instant' });
    await frames(2);
    if (!inView(target.getBoundingClientRect())) {
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
      await frames(2);
    }
    // a fixed header (or anything else pinned) over it now: back to where it was clicked, in sight
    if (!inView(target.getBoundingClientRect()) || !uncovered(target)) {
      window.scrollTo({ ...clickedAt, behavior: 'instant' });
      await frames(2);
    }
  }
  await settle(block);
  await frames(2);
}
