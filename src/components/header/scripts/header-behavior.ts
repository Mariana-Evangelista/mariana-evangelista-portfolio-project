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

/** Matches the `sm` breakpoint where the desktop navigation takes over. */
const DESKTOP_QUERY = "(min-width: 640px)";
const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const findHeaderElements = (): HeaderElements => ({
  root: document.documentElement,
  languageToggle: document.querySelector<HTMLButtonElement>("#language-toggle"),
  menuButton: document.querySelector<HTMLButtonElement>("#mobile-menu-button"),
  menu: document.querySelector<HTMLElement>("#mobile-menu"),
});

const initHeader = ({
  root,
  languageToggle,
  menuButton,
  menu,
}: HeaderElements) => {
  const header = menuButton?.closest<HTMLElement>("header") ?? null;
  const pageContent = document.querySelector<HTMLElement>("#main");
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

  /**
   * Every focusable element the open header exposes, in DOM/visual order.
   * Hidden desktop links report no client rects, so they are skipped.
   */
  const getFocusables = (): HTMLElement[] => {
    if (!header) return [];

    return Array.from(header.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (element) => element.getClientRects().length > 0,
    );
  };

  const setMenuOpen = (
    open: boolean,
    { restoreFocus = false }: { restoreFocus?: boolean } = {},
  ) => {
    if (!menu || !menuButton) return;

    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.dataset.state = open ? "open" : "closed";
    root.classList.toggle("overflow-hidden", open);

    // The overlay covers the page, so the content behind it should also leave
    // the accessibility tree and the tab order until the menu closes.
    if (pageContent) pageContent.inert = open;

    document.querySelectorAll<SVGElement>("[data-menu-icon]").forEach((icon) => {
      const closesMenu = icon.dataset.menuIcon === "close";
      icon.classList.toggle("hidden", open !== closesMenu);
    });

    syncMenuButtonLabel(localeStore.getLocale());

    if (open) {
      menu.querySelector<HTMLElement>(FOCUSABLE)?.focus();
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

  document.addEventListener("keydown", (event) => {
    if (!isMenuOpen()) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setMenuOpen(false, { restoreFocus: true });
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = getFocusables();
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.matchMedia(DESKTOP_QUERY).addEventListener("change", (event) => {
    if (event.matches) setMenuOpen(false);
  });
};

initHeader(findHeaderElements());
