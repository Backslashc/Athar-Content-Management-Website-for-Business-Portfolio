export type CategoryId = "religious" | "residential" | "facade" | "hospitality" | "healthcare";

/** `src` is relative to the assets folder; resolve it with `asset()`. */
export type AssetImage = { src: string; alt: string };

export type Project = {
  slug: string;
  title: string;
  summary: string;
  categories: CategoryId[];
  /** Index into `images` of the picture used on the project card. */
  coverIndex: number;
  images: AssetImage[];
  facts: { label: string; value: string }[];
  story: string;
  imageCredit?: string;
  note?: string;
  quote?: { text: string; source: string };
  /** Marks concept imagery that is not a photograph of a finished project. */
  illustrative?: boolean;
};
