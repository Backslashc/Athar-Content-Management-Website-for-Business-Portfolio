import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/projects/Gallery";
import { categoryLabel } from "@/content/categories";
import { asset } from "@/lib/assets";
import { getProject, getProjects } from "@/lib/projects";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.story,
    openGraph: { images: [asset(project.images[project.coverIndex].src)] },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = await getProject((await params).slug);
  if (!project) notFound();

  return (
    <div className="page">
      <section className="band page-top">
        <div className="wrap">
          <p className="eyebrow">Projects</p>
          <p className="h1 project-lead">Where intention becomes impact.</p>
          <div className="gp">
            <Link className="back" href={`/projects#${project.slug}`}>
              ← All projects
            </Link>
            <div>
              <Gallery images={project.images} />
              {project.imageCredit && <p className="muted image-credit">{project.imageCredit}</p>}
            </div>
            <div className="pd">
              <h1>{project.title}</h1>
              <p className="pcat">{project.categories.map(categoryLabel).join(" · ")}</p>
              <dl className="pf">
                {project.facts.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="story-1">{project.story}</p>
              {project.note && <p className="muted credit">{project.note}</p>}
              {project.quote && (
                <blockquote className="quote">
                  “{project.quote.text}”<cite>{project.quote.source}</cite>
                </blockquote>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
