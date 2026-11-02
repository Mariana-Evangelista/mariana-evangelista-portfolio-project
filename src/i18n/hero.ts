/**
 * Hero copy, sourced from the `hero` section of the PageSpec.
 *
 * Both locales live side by side so `src/i18n/index.ts` can render the default
 * locale while carrying the alternate one in data attributes for the client
 * side language switcher. No string is duplicated in the template.
 */

import type { HeroCopy } from "../types/hero";
import type { LocaleCopy } from "../types/i18n";

export const heroCopy: LocaleCopy<HeroCopy> = {
  en: {
    name: "Mariana Evangelista",
    role: "Software Developer | UI/UX Designer",
    subtitle: "Building unique solutions that convert with creativity.",
    supportText: "I'll help you bring your ideas to life.",
    cta: "Let's Talk!",
    seeMyWork: "See my work",
  },
  "pt-BR": {
    name: "Mariana Evangelista",
    role: "Software Developer | UI/UX Designer",
    subtitle: "Construindo soluções únicas que convertem com criatividade.",
    supportText: "Eu te ajudo a transformar suas ideias em realidade.",
    cta: "Vamos conversar!",
    seeMyWork: "Conheça meu trabalho",
  },
};
