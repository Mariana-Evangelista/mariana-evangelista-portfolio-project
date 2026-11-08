/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** Locale resolved from the request before the page is rendered. */
    locale: import("./types/i18n").Locale;
  }
}
