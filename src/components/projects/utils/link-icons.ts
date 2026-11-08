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

export const projectLinkIcon = (type: string): IconType =>
  LINK_ICONS[type.trim().toLowerCase()] ?? FaArrowUpRightFromSquare;
