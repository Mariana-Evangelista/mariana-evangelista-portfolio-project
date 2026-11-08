import type { Locale, LocaleCopy } from "../../../types/i18n";
import type {
  ServiceEntry,
  ServicePosition,
  ServicesCopy,
} from "../../../types/services";
import { localizedPair, localizedText } from "../../../i18n";

export const servicePositions = [
  1,
  2,
  3,
  4,
] as const satisfies readonly ServicePosition[];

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
