import { projects } from "@/content/projects";

// The only place pages read projects from. Async so a CMS can replace the local file without touching them.

export async function getProjects() {
  return projects;
}

export async function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
