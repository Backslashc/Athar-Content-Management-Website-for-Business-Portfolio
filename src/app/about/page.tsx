import type { Metadata } from "next";
import Image from "next/image";
import { AtharWord } from "@/components/about/AtharWord";
import { Pattern } from "@/components/brand/Pattern";
import { Photo } from "@/components/Photo";
import { approach, facts, founderPortrait, philosophy, team } from "@/content/about";
import { asset } from "@/lib/assets";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="page">
      <AtharWord />

      <section className="band page-top">
        <div className="wrap g2 about-intro">
          <div>
            <p className="eyebrow">About ATHAR</p>
            <h1 className="h1">A new name. An established understanding of light.</h1>
          </div>
          <p className="lead">
            A lighting consultancy and sourcing company based in Kuwait and working across the GCC,
            established in 2026. We begin with what a space needs light to achieve, then find the
            light that delivers it.
          </p>
        </div>
        <dl className="wrap g4 facts rule-in">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="band band-joined">
        <div className="wrap">
          <div className="g2 founder">
            <Photo image={founderPortrait} sizes="(max-width: 920px) 100vw, 600px" />
            <div className="founder-text">
              <p className="eyebrow">Founder and CEO</p>
              <h2>Wissam Allaf</h2>
              <p className="lead">
                More than 22 years in architectural lighting. Previously CEO of Spaces &amp;
                Concepts, Kuwait.
              </p>
              <blockquote>Light is more than something we see. It is something we feel.</blockquote>
            </div>
          </div>
        </div>
      </section>

      <section className="band band-joined">
        <div className="wrap">
          <div className="team-head">
            <p className="eyebrow">The team</p>
            <h2>Around Wissam, a small team for every stage of the light.</h2>
          </div>
          <ul className="team">
            {team.map(({ name, role, note, portrait }) => (
              <li className="tm" key={role}>
                <div className="tm-ph">
                  {portrait ? (
                    <Image
                      src={asset(portrait.src)}
                      alt={portrait.alt}
                      fill
                      sizes="(max-width: 920px) 50vw, 300px"
                    />
                  ) : (
                    <svg viewBox="0 0 80 100" aria-hidden="true">
                      <circle cx="40" cy="34" r="15" />
                      <path d="M12 92c2-19 13-30 28-30s26 11 28 30" />
                    </svg>
                  )}
                </div>
                <h3>{name}</h3>
                <p className="tm-role">{role}</p>
                <p className="tm-note">{note}</p>
              </li>
            ))}
          </ul>
          <p className="muted team-foot">Names and portraits to follow.</p>
        </div>
      </section>

      <section className="band amber">
        <Pattern />
        <div className="wrap philosophy-wrap">
          <p className="eyebrow">Our philosophy</p>
          <h2 className="h2">Maximum effect through concise intervention.</h2>
          <div className="g4 philosophy">
            {philosophy.map(({ title, text }) => (
              <div className="pr" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap g2">
          <div>
            <p className="eyebrow">How we work</p>
            <h2 className="h2">Begin with the effect. Then find the light.</h2>
          </div>
          <ol className="steps">
            {approach.map(({ title, text }, i) => (
              <li key={title}>
                <span className="n">0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
