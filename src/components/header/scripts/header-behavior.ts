import type { Locale } from "../../../types/i18n";
import type { HeaderElements } from "../../../types/header";
import { persistLocale } from "../../../i18n/preference";
import { getBackgroundRegions } from "../utils/background";
import { getFocusableElements, trapFocus } from "../utils/focus";

const DESKTOP_QUERY = "(min-width: 768px)";

const findHeaderElements = (): HeaderElements => {
  const menuButton = document.querySelector<HTMLButtonElement>(
    "#mobile-menu-button",
  );
  const header = menuButton?.closest<HTMLElement>("header") ?? null;

  return {
    root: document.documentElement,
    languageToggle:
      document.querySelector<HTMLAnchorElement>("#language-toggle"),
    menuButton,
    menu: document.querySelector<HTMLElement>("#mobile-menu"),
    background: header ? getBackgroundRegions(header) : [],
  };
};

const currentLocale = (root: HTMLElement): Locale =>
  root.dataset.locale === "pt-BR" ? "pt-BR" : "en";

const targetLocale = (element: HTMLAnchorElement): Locale | null => {
  const value = element.dataset.localeTarget;
  return value === "en" || value === "pt-BR" ? value : null;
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

    background.forEach((region) => {
      region.inert = open;
    });

    document.querySelectorAll<SVGElement>("[data-menu-icon]").forEach((icon) => {
      const closesMenu = icon.dataset.menuIcon === "close";
      icon.classList.toggle("hidden", open !== closesMenu);
    });

    syncMenuButtonLabel(currentLocale(root));

    if (open) {
      getFocusableElements(menu)[0]?.focus();
    } else if (restoreFocus) {
      menuButton.focus();
    }
  };

  languageToggle?.addEventListener("click", () => {
    const next = targetLocale(languageToggle);
    if (next) persistLocale(next);
  });

  menuButton?.addEventListener("click", () => setMenuOpen(!isMenuOpen()));

  header?.addEventListener("click", (event) => {
    if (!isMenuOpen()) return;

    const target = event.target;
    if (target instanceof Element && target.closest("a")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (!isMenuOpen()) return;

    const target = event.target;
    if (!(target instanceof Node)) return;
    if (menu?.contains(target) || menuButton?.contains(target)) return;

    setMenuOpen(false);
  });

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
