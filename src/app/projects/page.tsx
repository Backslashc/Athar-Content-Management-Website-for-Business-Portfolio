import type { Metadata } from "next";
import { ProjectIndex } from "@/components/projects/ProjectIndex";
import { getProjects } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const projects = await getProjects();
  // only what the cards need is sent to the browser
  const cards = projects.map((project) => ({
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    categories: project.categories,
    cover: project.images[project.coverIndex],
    imageCount: project.images.length,
    illustrative: project.illustrative,
  }));

  return (
    <div className="page">
      <section className="band page-top">
        <div className="wrap">
          <p className="eyebrow">Projects</p>
          <h1 className="h1">Where intention becomes impact.</h1>
          <ProjectIndex projects={cards} />
        </div>
      </section>
    </div>
  );
}
