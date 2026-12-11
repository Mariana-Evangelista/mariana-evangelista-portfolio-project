const isPortuguese = window.location.pathname.startsWith("/pt-br/");

if (isPortuguese) {
  document.documentElement.lang = "pt-BR";
  document.documentElement.dataset.locale = "pt-BR";

  const scope = document.querySelector('[data-not-found-scope="pt-BR"]');

  if (scope) {
    const title = scope.dataset.notFoundTitle;
    const description = scope.dataset.notFoundDescription;

    if (title) {
      document.title = title;

      for (const selector of [
        'meta[property="og:title"]',
        'meta[name="twitter:title"]',
      ]) {
        document.querySelectorAll(selector).forEach((element) => {
          element.setAttribute("content", title);
        });
      }
    }

    if (description) {
      for (const selector of [
        'meta[name="description"]',
        'meta[property="og:description"]',
        'meta[name="twitter:description"]',
      ]) {
        document.querySelectorAll(selector).forEach((element) => {
          element.setAttribute("content", description);
        });
      }
    }

    document
      .querySelectorAll('meta[property="og:locale"]')
      .forEach((element) => element.setAttribute("content", "pt_BR"));
  }

  document.querySelectorAll("[data-not-found-scope]").forEach((element) => {
    element.classList.toggle(
      "hidden",
      element.dataset.notFoundScope !== "pt-BR",
    );
  });
}
