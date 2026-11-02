/**
 * Keyboard focus helpers for the mobile navigation overlay.
 *
 * The overlay lives inside the fixed header, so the header row (logo, language
 * switcher, hamburger) and the menu links share one focus ring. These helpers
 * walk only painted controls, which skips the desktop navigation while the
 * overlay is active, and wrap Tab / Shift+Tab at the ends so focus never
 * escapes behind the overlay.
 */

/** Controls that can receive keyboard focus, in DOM order. */
export const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Painted focusable descendants of `container`.
 *
 * `getClientRects()` filters out controls hidden by the responsive layout
 * (for example the desktop nav below `sm`), so the ring always matches what
 * the visitor can actually see and reach.
 */
export const getFocusableElements = (container: HTMLElement): HTMLElement[] =>
  Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((element) => element.getClientRects().length > 0);

/**
 * Keeps Tab / Shift+Tab inside `container`.
 *
 * Returns `true` when the event was handled so callers can stop there. Focus
 * that has drifted outside the container is pulled back to the first (or last,
 * for Shift+Tab) control instead of being left on content behind the overlay.
 */
export const trapFocus = (
  event: KeyboardEvent,
  container: HTMLElement,
): boolean => {
  const focusable = getFocusableElements(container);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!first || !last) return false;

  const active = document.activeElement;
  const focusInsideHeader =
    active instanceof Element && container.contains(active);

  if (!focusInsideHeader) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
    return true;
  }

  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
    return true;
  }

  if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
    return true;
  }

  return false;
};
