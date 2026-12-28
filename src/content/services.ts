import type { AssetImage } from "./types";

export const kelvinImage: AssetImage = {
  src: "images/services/office-interior.jpg",
  alt: "Office interior with shelving, regraded to the selected colour temperature",
};

export const services = [
  {
    title: "Lighting consultancy and design",
    text: "From first concept to technical detail.",
    items: [
      "Concept and design consultancy",
      "Interior, exterior, facade, landscape and underwater lighting",
      "Layouts, specifications and DIALux evo calculations",
      "Shop and coordination drawings",
      "Custom made solutions",
    ],
  },
  {
    title: "Sourcing and supply",
    text: "The right product for each application, from European and selected Chinese manufacturers.",
    items: [
      "Manufacturer and product evaluation",
      "Technical and commercial comparisons",
      "Procurement and delivery coordination",
      "Custom product development",
    ],
  },
  {
    title: "Installation supervision",
    text: "On site guidance, night inspections and final aiming, including supply only projects installed by others.",
    items: [
      "Coordination with contractors",
      "Review of electrical provisions",
      "On site and night time inspections",
      "Final aiming and adjustment",
    ],
  },
  {
    title: "After sales support",
    text: "18 months of complimentary maintenance on standard supply contracts, subject to contractual terms and separate from the manufacturer’s warranty.",
    items: ["Technical assistance", "Maintenance support"],
  },
];

export const sectors: { title: string; image: AssetImage }[] = [
  {
    title: "Residential",
    image: { src: "images/services/sector-residential.jpg", alt: "Villa courtyard lit at night" },
  },
  {
    title: "Hospitality and commercial",
    image: {
      src: "images/services/office-interior.jpg",
      alt: "Office interior with warm shelving light",
    },
  },
  {
    title: "Healthcare",
    image: { src: "images/services/sector-healthcare.jpg", alt: "Hospital campus lit at night" },
  },
  {
    title: "Facade and landscape",
    image: {
      src: "images/services/sector-facade.jpg",
      alt: "Tower facade with linear light outlining its geometry",
    },
  },
];

/** Partners without a logo file are set in type. */
export const partners: {
  name: string;
  country: string;
  logo?: { src: string; width: number; height: number };
}[] = [
  {
    name: "TAL",
    country: "Belgium",
    logo: { src: "images/partners/tal.png", width: 594, height: 237 },
  },
  {
    name: "Masiero",
    country: "Italy",
    logo: { src: "images/partners/masiero.png", width: 600, height: 91 },
  },
  {
    name: "Platek",
    country: "Italy",
    logo: { src: "images/partners/platek.png", width: 600, height: 160 },
  },
  {
    name: "Vibia",
    country: "Spain",
    logo: { src: "images/partners/vibia.png", width: 600, height: 137 },
  },
  {
    name: "Lodes",
    country: "Italy",
    logo: { src: "images/partners/lodes.png", width: 600, height: 170 },
  },
  {
    name: "Alabastro Italiano",
    country: "Italy",
    logo: { src: "images/partners/alabastro-italiano.png", width: 600, height: 115 },
  },
  {
    name: "BUHO",
    country: "China",
    logo: { src: "images/partners/buho.png", width: 204, height: 240 },
  },
  {
    name: "BRAITIA",
    country: "France and China",
    logo: { src: "images/partners/braitia.png", width: 600, height: 118 },
  },
  { name: "ARTEMIDE", country: "Italy" },
  { name: "ROBERS", country: "Germany" },
];
