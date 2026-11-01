/**
 * Client behaviour for the fixed header.
 *
 * Two concerns share the header: the locale switcher (persisted in
 * localStorage, applied to every `data-i18n-*` node on the page) and the
 * mobile overlay (open/close, focus trap, Escape). Both are wired once by
 * `initHeader` against the elements the header renders.
 */

import type { HeaderElements } from "../../../types/header";
import type { Locale } from "../../../types/i18n";

const STORAGE_KEY = "mariana-locale";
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

const isLocale = (value: string | null): value is Locale =>
  value === "en" || value === "pt-BR";

/**
 * Locale the document was rendered in. Reading `<html lang>` keeps this module
 * out of the copy graph, so no copy ships to the browser; "en" is only a
 * last-resort default for a document that declares an unknown language.
 */
const renderedLocale = (root: HTMLElement): Locale =>
  isLocale(root.lang) ? root.lang : "en";

/** Persisted choice, if any. */
const readStoredLocale = (): Locale | null => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isLocale(stored) ? stored : null;
  } catch {
    return null;
  }
};

const storeLocale = (locale: Locale) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Private browsing or a blocked storage partition: the toggle still works.
  }
};

/** Swaps every string the header owns, plus any section that opts in later. */
const swapPageCopy = (locale: Locale) => {
  document.querySelectorAll<HTMLElement>("[data-i18n-en]").forEach((el) => {
    const value =
      locale === "pt-BR" ? el.dataset.i18nPtBr : el.dataset.i18nEn;
    if (value) el.textContent = value;
  });

  document
    .querySelectorAll<HTMLElement>("[data-i18n-aria-en]")
    .forEach((el) => {
      const value =
        locale === "pt-BR"
          ? el.dataset.i18nAriaPtBr
          : el.dataset.i18nAriaEn;
      if (value) el.setAttribute("aria-label", value);
    });
};

const initHeader = ({
  root,
  languageToggle,
  languageCode,
  menuButton,
  menu,
}: HeaderElements) => {
  let locale: Locale = readStoredLocale() ?? renderedLocale(root);

  const isMenuOpen = () => Boolean(menu && !menu.hidden);

  /** The hamburger label follows both the locale and the open state. */
  const syncMenuButtonLabel = () => {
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

  const applyLocale = (next: Locale) => {
    locale = next;
    root.lang = next;
    root.dataset.locale = next;

    swapPageCopy(next);

    if (languageCode) {
      languageCode.textContent = next === "pt-BR" ? "PT" : "EN";
    }

    syncMenuButtonLabel();
  };

  const setLocale = (next: Locale) => {
    if (next === locale) return;

    applyLocale(next);
    storeLocale(next);
    document.dispatchEvent(
      new CustomEvent<{ locale: Locale }>("localechange", {
        detail: { locale: next },
      }),
    );
  };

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

    syncMenuButtonLabel();

    if (open) {
      getMenuFocusables()[0]?.focus();
    } else if (restoreFocus) {
      menuButton.focus();
    }
  };

  languageToggle?.addEventListener("click", () => {
    setLocale(locale === "en" ? "pt-BR" : "en");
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

  applyLocale(locale);
};

initHeader(findHeaderElements());
