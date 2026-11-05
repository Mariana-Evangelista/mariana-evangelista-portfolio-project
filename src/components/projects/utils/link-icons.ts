/**
 * Maps a project link `type` to the icon the card prints next to it.
 *
 * The data file stays presentation-free: it stores only a short type such as
 * `github` or `figma`, and this table decides which react-icons glyph represents
 * it. Unknown types fall back to the generic external-link icon, so a new link
 * in `projects.json` still renders and is announced correctly instead of
 * dropping the icon or breaking the build.
 */

import type { IconType } from "react-icons";
import {
  FaArrowUpRightFromSquare,
  FaBehance,
  FaDribbble,
  FaFigma,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
} from "react-icons/fa6";

const LINK_ICONS: Readonly<Record<string, IconType>> = {
  behance: FaBehance,
  demo: FaGlobe,
  dribbble: FaDribbble,
  external: FaArrowUpRightFromSquare,
  figma: FaFigma,
  github: FaGithub,
  instagram: FaInstagram,
  linkedin: FaLinkedin,
  site: FaGlobe,
  website: FaGlobe,
  youtube: FaYoutube,
};

/** Resolves the icon for `type`; unknown types get the external-link glyph. */
export const projectLinkIcon = (type: string): IconType =>
  LINK_ICONS[type.trim().toLowerCase()] ?? FaArrowUpRightFromSquare;
