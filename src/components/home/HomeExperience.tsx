"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { heroImage } from "@/content/home";
import { asset } from "@/lib/assets";
import { createIntro } from "@/lib/intro";
import { createHeroScene } from "@/lib/webgl/hero-scene";

/** The hero and the introduction that opens onto it. `children` is the rest of the home page. */
export function HomeExperience({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const background = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const sceneCanvas = useRef<HTMLCanvasElement>(null);
  const logo = useRef<SVGSVGElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLAnchorElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const introCanvas = useRef<HTMLCanvasElement>(null);
  const skip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const scene = createHeroScene(hero.current!, sceneCanvas.current!, photo.current!);
    const intro = createIntro(
      {
        page: page.current!,
        overlay: overlay.current!,
        canvas: introCanvas.current!,
        skip: skip.current!,
        header: document.getElementById("site-header")!,
        logo: logo.current!,
        copy: copy.current!,
        background: background.current!,
        cue: cue.current!,
      },
      () => scene?.start(),
    );
    return () => {
      intro.destroy();
      scene?.destroy();
    };
  }, []);

  return (
    <>
      <div className="page" ref={page}>
        <section className="hero" ref={hero}>
          <div className="hero-bg" ref={background}>
            <Image
              ref={photo}
              src={asset(heroImage.src)}
              alt={heroImage.alt}
              fill
              sizes="100vw"
              quality={85}
              loading="eager"
              fetchPriority="high"
            />
            <canvas ref={sceneCanvas} aria-hidden="true" />
            <div className="shade" />
          </div>
          <div className="wrap hero-grid">
            <div className="hero-text">
              <Logo className="hero-logo" ref={logo} role="img" aria-label="ATHAR" />
              <div className="hero-copy" ref={copy}>
                <p className="kick" data-staged>
                  Lighting Consultancy &amp; Sourcing
                </p>
                <h1>
                  <span className="lbl" data-staged>
                    Precision with purpose.
                  </span>{" "}
                  <span className="lbl hl" data-staged>
                    Performance with impact.
                  </span>
                </h1>
                <div className="hero-ctas">
                  <Link className="btn b-amb" href="/contact" data-staged>
                    <span>Start a conversation</span> <b aria-hidden="true">→</b>
                  </Link>
                  <Link className="btn b-gh" href="/projects" data-staged>
                    <span>Selected projects</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <a className="cue" ref={cue} href="#featured" aria-label="Scroll to selected projects">
            <span>Scroll</span>
            <i aria-hidden="true" />
          </a>
        </section>
        {children}
      </div>

      <div className="intro" ref={overlay} aria-hidden="true">
        <div className="intro-bg" />
        <canvas ref={introCanvas} />
      </div>
      <button className="skip" ref={skip} type="button">
        Skip introduction
      </button>
    </>
  );
}
