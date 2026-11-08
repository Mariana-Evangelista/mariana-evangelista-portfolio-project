/**
 * Turns the flat `services` copy keys into the ordered entry list the section
 * renders.
 *
 * `page-spec.json` stores the services as `item1Title` … `item4Description`
 * plus a parallel `numbers` list, for both locales. The renderer only wants a
 * plain array, so the mapping lives here — one place that pairs the numbers
 * with the copy by index and resolves each string to its rendered locale plus
 * the alternate one in data attributes.
 *
 * The builder fails loudly if the spec numbers fewer entries than the copy
 * declares, instead of rendering an empty circle.
 */

import type { Locale, LocaleCopy } from "../../../types/i18n";
import type {
  ServiceEntry,
  ServicePosition,
  ServicesCopy,
} from "../../../types/services";
import { localizedPair, localizedText } from "../../../i18n";

/** Positions the section renders, in reference order. */
export const servicePositions = [
  1,
  2,
  3,
  4,
] as const satisfies readonly ServicePosition[];

/** Pairs the spec numbers with the copy, one entry per position. */
export function buildServiceEntries(
  copy: LocaleCopy<ServicesCopy>,
  numbers: LocaleCopy<string[]>,
  locale: Locale,
): ServiceEntry[] {
  return servicePositions.map((position) => {
    const index = position - 1;
    const number = numbersFor(numbers, index);

    return {
      position,
      number: localizedPair(number.en, number["pt-BR"], locale),
      title: localizedText(copy, `item${position}Title`, locale),
      description: localizedText(copy, `item${position}Description`, locale),
    };
  });
}

/** Reads the marker for `index`, failing when the spec list is too short. */
function numbersFor(
  numbers: LocaleCopy<string[]>,
  index: number,
): LocaleCopy<string> {
  const en = numbers.en[index];
  const ptBR = numbers["pt-BR"][index];

  if (typeof en !== "string" || typeof ptBR !== "string") {
    throw new Error(
      `page-spec.json: services "numbers" has no marker at position ${index + 1}.`,
    );
  }

  return { en, "pt-BR": ptBR };
}
