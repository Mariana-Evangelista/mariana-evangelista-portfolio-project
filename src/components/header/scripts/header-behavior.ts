/**
 * Client behaviour for the fixed header.
 *
 * Two concerns share the header:
 *
 * 1. The locale switcher delegates to the shared locale store (`./i18n/store`).
 *    The store resolves the initial locale, persists changes, and notifies this
 *    module, which applies all localized copy through `applyDocumentLocale`.
 *    Copy is imported nowhere in this file, so the browser bundle stays free of
 *    translation strings and every section keeps a single copy of its markup.
 *    The visible locale code is just another localized node, so the switcher
 *    adds no update path of its own.
 *
 * 2. The mobile overlay (open/close, focus management, Escape) is wired once by
 *    `initHeader` against the elements the header renders.
 *
 * The overlay sits below the fixed header, so the header row — logo, language
 * switcher, hamburger — stays visible and interactive while the menu is open.
 * Keyboard focus cycles through the whole header in visual order, which keeps
 * those visible controls reachable without letting focus escape behind the
 * overlay.
 */

import type { Locale } from "../../../types/i18n";
import type { HeaderElements } from "../../../types/header";
import { localeStore } from "../../../i18n/store";
import { applyDocumentLocale } from "../../../utils/locale-dom";
import { getBackgroundRegions } from "../utils/background";
import { getFocusableElements, trapFocus } from "../utils/focus";

/** Matches the `md` breakpoint where the desktop navigation takes over. */
const DESKTOP_QUERY = "(min-width: 768px)";

const findHeaderElements = (): HeaderElements => {
  const menuButton = document.querySelector<HTMLButtonElement>(
    "#mobile-menu-button",
  );
  const header = menuButton?.closest<HTMLElement>("header") ?? null;

  return {
    root: document.documentElement,
    languageToggle:
      document.querySelector<HTMLButtonElement>("#language-toggle"),
    menuButton,
    menu: document.querySelector<HTMLElement>("#mobile-menu"),
    background: header ? getBackgroundRegions(header) : [],
  };
};

const initHeader = ({
  root,
  languageToggle,
  menuButton,
  menu,
  background,
}: HeaderElements) => {
  const header = menuButton?.closest<HTMLElement>("header") ?? null;
  const isMenuOpen = () => Boolean(menu && !menu.hidden);

  /** The hamburger label follows both the locale and the open state. */
  const syncMenuButtonLabel = (locale: Locale) => {
    if (!menuButton) return;

    const ptBR = locale === "pt-BR";
    const open = isMenuOpen();
    const labels = open
      ? {
          en: menuButton.dataset.closeMenuEn,
          pt: menuButton.dataset.closeMenuPtBr,
        }
      : {
          en: menuButton.dataset.openMenuEn,
          pt: menuButton.dataset.openMenuPtBr,
        };

    const label = ptBR ? labels.pt : labels.en;
    if (label) menuButton.setAttribute("aria-label", label);
  };

  /** Applies the active locale to the document and to header-only chrome. */
  const renderLocale = (locale: Locale) => {
    applyDocumentLocale(locale);
    syncMenuButtonLabel(locale);
  };

  // Runs immediately with the resolved locale (stored choice or `<html lang>`)
  // and again on every change, so first paint and toggles share one path.
  localeStore.subscribe(renderLocale);

  const setMenuOpen = (
    open: boolean,
    { restoreFocus = false }: { restoreFocus?: boolean } = {},
  ) => {
    if (!menu || !menuButton) return;

    menu.hidden = !open;
    menu.dataset.state = open ? "open" : "closed";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.dataset.state = open ? "open" : "closed";
    root.classList.toggle("overflow-hidden", open);

    // The overlay covers the page, so everything outside the header should
    // leave the accessibility tree and the tab order until the menu closes.
    // `background` is resolved from the DOM once, so later sections and the
    // footer are covered without extra wiring.
    background.forEach((region) => {
      region.inert = open;
    });

    document.querySelectorAll<SVGElement>("[data-menu-icon]").forEach((icon) => {
      const closesMenu = icon.dataset.menuIcon === "close";
      icon.classList.toggle("hidden", open !== closesMenu);
    });

    syncMenuButtonLabel(localeStore.getLocale());

    if (open) {
      getFocusableElements(menu)[0]?.focus();
    } else if (restoreFocus) {
      menuButton.focus();
    }
  };

  languageToggle?.addEventListener("click", () => {
    localeStore.toggleLocale();
  });

  menuButton?.addEventListener("click", () => setMenuOpen(!isMenuOpen()));

  // Following any link in the header dismisses the overlay, including the logo
  // and the menu's CTA, so the page never scrolls underneath an open menu.
  header?.addEventListener("click", (event) => {
    if (!isMenuOpen()) return;

    const target = event.target;
    if (target instanceof Element && target.closest("a")) {
      setMenuOpen(false);
    }
  });

  // Clicking anywhere outside the menu dismisses the dropdown. The trigger is
  // excluded on purpose: its own click handler owns opening/closing, and this
  // listener would otherwise close the menu on the same click that opened it.
  document.addEventListener("click", (event) => {
    if (!isMenuOpen()) return;

    const target = event.target;
    if (!(target instanceof Node)) return;
    if (menu?.contains(target) || menuButton?.contains(target)) return;

    setMenuOpen(false);
  });

  // A hash change can also come from browser history or another control, not
  // just from a link inside the header. Closing here keeps the menu from
  // floating over a destination the visitor has already chosen.
  window.addEventListener("hashchange", () => {
    if (isMenuOpen()) setMenuOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (!isMenuOpen()) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setMenuOpen(false, { restoreFocus: true });
      return;
    }

    if (event.key !== "Tab" || !header) return;

    trapFocus(event, header);
  });

  window.matchMedia(DESKTOP_QUERY).addEventListener("change", (event) => {
    if (event.matches) setMenuOpen(false);
  });
};

initHeader(findHeaderElements());
