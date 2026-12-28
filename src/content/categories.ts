import type { CategoryId } from "./types";

export const categories: { id: CategoryId; label: string }[] = [
  { id: "religious", label: "Religious" },
  { id: "residential", label: "Residential" },
  { id: "facade", label: "Facade lighting" },
  { id: "hospitality", label: "Hospitality and commercial" },
  { id: "healthcare", label: "Healthcare" },
];

export const categoryLabel = (id: CategoryId) =>
  categories.find((category) => category.id === id)?.label ?? id;
