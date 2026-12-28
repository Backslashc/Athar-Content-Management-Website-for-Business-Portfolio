import Link from "next/link";
import { HomeExperience } from "@/components/home/HomeExperience";
import { Photo } from "@/components/Photo";
import { featured } from "@/content/home";

export default function HomePage() {
  return (
    <HomeExperience>
      <section className="feat" id="featured">
        <div className="wrap">
          <div className="feat-head">
            <h2 className="eyebrow">Selected projects</h2>
            <Link className="btn b-gh" href="/projects">
              <span>All projects</span>
            </Link>
          </div>
          <div className="g3">
            {featured.map(({ slug, title, summary, image }) => (
              <Link key={slug} className="tile" href={`/projects/${slug}`}>
                <Photo
                  image={image}
                  sizes="(max-width: 560px) 150vw, (max-width: 920px) 100vw, 800px"
                />
                <h3>{title}</h3>
                <p>{summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </HomeExperience>
  );
}
