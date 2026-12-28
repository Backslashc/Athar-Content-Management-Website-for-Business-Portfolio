import type { AssetImage } from "./types";

export const heroImage: AssetImage = {
  src: "images/home/hero-court.jpg",
  alt: "Covered entrance court at night, with linear lights running across the ceiling and the paving toward the glazed lobby",
};

export const featured: { slug: string; title: string; summary: string; image: AssetImage }[] = [
  {
    slug: "mamluki-mosque",
    title: "Mamluki Mosque",
    summary: "Religious architecture, Al Masayel",
    image: { src: "images/home/featured-mamluki-mosque.jpg", alt: "Mamluki Mosque lit at night" },
  },
  {
    slug: "sheikh-nasser-villa",
    title: "Sheikh Nasser Villa",
    summary: "Private residence, Kuwait",
    image: {
      src: "images/home/featured-sheikh-nasser-villa.jpg",
      alt: "Sheikh Nasser Villa facade at night",
    },
  },
  {
    slug: "tamdeen-square",
    title: "Tamdeen Square",
    summary: "Three residential towers, Sabah Al Salem",
    image: {
      src: "images/home/featured-tamdeen-square.jpg",
      alt: "Tamdeen Square towers at night",
    },
  },
];
