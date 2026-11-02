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
 * 2. The mobile overlay (open/close, focus trap, Escape) is wired once by
 *    `initHeader` against the elements the header renders.
 */

import type { Locale } from "../../../types/i18n";
import type { HeaderElements } from "../../../types/header";
import { localeCodes } from "../../../i18n/locale";
import { localeStore } from "../../../i18n/store";
import { applyDocumentLocale } from "../../../utils/locale-dom";

const DESKTOP_QUERY = "(min-width: 1024px)";
const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const findHeaderElements = (): HeaderElements => ({
  root: document.documentElement,
  languageToggle: document.querySelector<HTMLButtonElement>("#language-toggle"),
  languageCode: document.querySelector<HTMLElement>("[data-language-code]"),
  menuButton: document.querySelector<HTMLButtonElement>("#mobile-menu-button"),
  menu: document.querySelector<HTMLElement>("#mobile-menu"),
});

const initHeader = ({
  root,
  languageToggle,
  languageCode,
  menuButton,
  menu,
}: HeaderElements) => {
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

    if (languageCode) {
      languageCode.textContent = localeCodes[locale];
    }

    syncMenuButtonLabel(locale);
  };

  // Runs immediately with the resolved locale (stored choice or `<html lang>`)
  // and again on every change, so first paint and toggles share one path.
  localeStore.subscribe(renderLocale);

  const getMenuFocusables = (): HTMLElement[] =>
    menu ? Array.from(menu.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];

  const setMenuOpen = (
    open: boolean,
    { restoreFocus = false }: { restoreFocus?: boolean } = {},
  ) => {
    if (!menu || !menuButton) return;

    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.dataset.state = open ? "open" : "closed";
    root.classList.toggle("overflow-hidden", open);

    document.querySelectorAll<SVGElement>("[data-menu-icon]").forEach((icon) => {
      const closesMenu = icon.dataset.menuIcon === "close";
      icon.classList.toggle("hidden", open !== closesMenu);
    });

    syncMenuButtonLabel(localeStore.getLocale());

    if (open) {
      getMenuFocusables()[0]?.focus();
    } else if (restoreFocus) {
      menuButton.focus();
    }
  };

  languageToggle?.addEventListener("click", () => {
    localeStore.toggleLocale();
  });

  menuButton?.addEventListener("click", () => setMenuOpen(!isMenuOpen()));

  menu?.querySelectorAll<HTMLElement>("[data-mobile-nav-link]").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (!isMenuOpen()) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setMenuOpen(false, { restoreFocus: true });
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = getMenuFocusables();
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
