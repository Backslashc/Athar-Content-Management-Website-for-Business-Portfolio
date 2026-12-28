"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/Photo";
import { categories } from "@/content/categories";
import type { AssetImage, CategoryId } from "@/content/types";

export type ProjectCard = {
  slug: string;
  title: string;
  summary: string;
  categories: CategoryId[];
  cover: AssetImage;
  imageCount: number;
  illustrative?: boolean;
};

const FIRST_ROW = 3;

const filters = [{ id: "all" as const, label: "All" }, ...categories];

export function ProjectIndex({ projects }: { projects: ProjectCard[] }) {
  const [filter, setFilter] = useState<CategoryId | "all">("all");
  const visible = projects.filter(
    (project) => filter === "all" || project.categories.includes(filter),
  );

  return (
    <>
      <div className="fchips" role="group" aria-label="Filter projects by category">
        {filters.map(({ id, label }) => (
          <button
            key={id}
            className="fchip"
            type="button"
            aria-pressed={id === filter}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="pgrid">
        {visible.map((project, i) => (
          <Link
            key={project.slug}
            id={project.slug}
            className="pcard tile"
            href={`/projects/${project.slug}`}
          >
            <Photo
              image={{ src: project.cover.src, alt: "" }}
              sizes="(max-width: 560px) 100vw, (max-width: 920px) 50vw, 400px"
              eager={i < FIRST_ROW}
            >
              {project.illustrative && <span className="ill">Illustrative</span>}
            </Photo>
            <h3>{project.title}</h3>
            <p>
              {project.summary} · {project.imageCount} images
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
