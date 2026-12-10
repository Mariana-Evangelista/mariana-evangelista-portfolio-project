import type { NotFoundCopy } from "../../types/not-found";
import { notFoundCopyData, readCopy } from "../copy";

const notFoundKeys = [
  "title",
  "message",
  "cta",
] as const satisfies readonly (keyof NotFoundCopy)[];

export const notFoundCopy = readCopy<NotFoundCopy>(
  notFoundCopyData,
  notFoundKeys,
  "notFound",
);
