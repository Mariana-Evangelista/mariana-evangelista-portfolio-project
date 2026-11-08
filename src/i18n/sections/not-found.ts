import pageSpec from "../../../page-spec.json";
import type { NotFoundCopy } from "../../types/not-found";
import { readCopy } from "../page-spec";

const notFoundKeys = [
  "title",
  "message",
  "cta",
] as const satisfies readonly (keyof NotFoundCopy)[];

export const notFoundCopy = readCopy<NotFoundCopy>(
  pageSpec.notFound?.copy,
  notFoundKeys,
  "notFound",
);
