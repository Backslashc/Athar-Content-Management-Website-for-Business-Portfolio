import type { AssetImage } from "./types";

export const facts = [
  { label: "Established", value: "2026" },
  { label: "Based in", value: "Kuwait" },
  { label: "Focus", value: "Consultancy and sourcing" },
  { label: "Working across", value: "The GCC" },
];

export const founderPortrait: AssetImage = {
  src: "images/team/wissam-allaf-cutout.webp",
  alt: "Portrait of Wissam Allaf, founder and CEO of ATHAR",
};

/** Names and portraits are still to come from ATHAR. */
export const team: { name: string; role: string; note: string; portrait?: AssetImage }[] = [
  {
    name: "Team member",
    role: "Lighting Design",
    note: "Concepts, layouts and DIALux evo calculations",
  },
  {
    name: "Team member",
    role: "Sourcing & Supply",
    note: "Manufacturers, samples and procurement",
  },
  {
    name: "Team member",
    role: "Project Coordination",
    note: "Contractors, programme and follow up",
  },
  {
    name: "Team member",
    role: "Site Supervision",
    note: "Installation, night reviews and final aiming",
  },
];

export const philosophy = [
  { title: "Intention", text: "Understand what the space needs." },
  { title: "Intervention", text: "Introduce light with precision." },
  { title: "Transformation", text: "Shape surface, structure and focus." },
  { title: "Impact", text: "Change how the space is felt." },
];

export const approach = [
  { title: "Understand", text: "The vision, the atmosphere, the constraints." },
  { title: "Explore", text: "Approaches, fixtures and sourcing options." },
  { title: "Refine", text: "Calculations, specifications and drawings." },
  { title: "Deliver", text: "Supply, supervision, aiming and aftercare." },
];
