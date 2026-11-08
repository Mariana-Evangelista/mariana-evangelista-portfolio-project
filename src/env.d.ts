/// <reference types="astro/client" />

declare namespace App {
  interface Locals {

    locale: import("./types/i18n").Locale;
  }
}
