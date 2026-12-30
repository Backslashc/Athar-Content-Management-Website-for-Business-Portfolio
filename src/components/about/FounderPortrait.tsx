"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { founderPortrait } from "@/content/about";
import { asset } from "@/lib/assets";
import { createPortrait, FOUNDER } from "@/lib/webgl/portrait";

/** The founder in front of an arch of light. Moving across the section moves the light on him. */
export function FounderPortrait({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = scene.current!;
    const portrait = createPortrait(canvas.current!, frame, spot.current!, FOUNDER, () =>
      frame.classList.add("ready"),
    );
    frame.classList.toggle("no-gl", !portrait);
    return () => {
      portrait?.destroy();
      frame.classList.remove("ready");
    };
  }, []);

  return (
    <section className="founder" ref={scene}>
      <canvas className="founder-gl" ref={canvas} aria-hidden="true" />
      <div className="wrap g2 founder-in">
        <div className="founder-stage">
          <div
            className="founder-spot"
            ref={spot}
            role="img"
            aria-label={founderPortrait.alt}
            style={{ "--cutout": `url("${asset(founderPortrait.src)}")` } as CSSProperties}
          />
        </div>
        <div className="founder-text">{children}</div>
      </div>
    </section>
  );
}
