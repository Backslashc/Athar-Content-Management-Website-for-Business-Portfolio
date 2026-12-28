"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/brand/Logo";
import { prefersReducedMotion } from "@/lib/motion";
import { ARABIC_MARK, createGlow } from "@/lib/webgl/glow";

const DURATION = 7;
const WORDS_AT = 5.4;
const DELAY_MS = 350;

/** The Arabic name, lit the way the logo is at the end of the introduction. */
export function AtharWord() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<SVGSVGElement>(null);

  useEffect(() => {
    // Kept in variables: leaving the page empties the refs before the observer below stops.
    const frame = section.current!;
    const target = mark.current!;
    const { classList } = frame;
    let time = 0;
    let raf = 0;

    const draw = () => glow?.render(time);
    const glow = createGlow(canvas.current!, ARABIC_MARK, draw);
    if (!glow) {
      classList.add("no-gl", "shown");
      return;
    }

    const place = () => {
      const { left, top, width, height } = target.getBoundingClientRect();
      if (!width) return; // the page is hidden
      const origin = frame.getBoundingClientRect();
      glow.place({ left: left - origin.left, top: top - origin.top, width, height });
      draw();
    };
    const resized = new ResizeObserver(place);
    resized.observe(frame);

    if (prefersReducedMotion()) {
      time = DURATION;
      classList.add("shown");
    } else {
      classList.remove("shown");
      const start = performance.now() + DELAY_MS;
      const step = (now: number) => {
        time = Math.min(DURATION, Math.max(0, (now - start) / 1000));
        draw();
        if (time > WORDS_AT) classList.add("shown");
        if (time < DURATION) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    return () => {
      cancelAnimationFrame(raf);
      resized.disconnect();
      glow.destroy();
    };
  }, []);

  return (
    <section className="athar" ref={section}>
      <canvas className="aw-gl" ref={canvas} aria-hidden="true" />
      <div className="aw" role="img" aria-label="أثر, athar">
        <Logo variant="arabic" ref={mark} aria-hidden="true" />
      </div>
      <p className="aw-words">
        <span className="lbl">Trace.</span> <span className="lbl">Imprint.</span>{" "}
        <span className="lbl">Impact.</span>
      </p>
      <p className="aw-words aw-ar" dir="rtl" lang="ar">
        <span className="lbl">أثر.</span> <span className="lbl">بصمة.</span>{" "}
        <span className="lbl">تأثير.</span>
      </p>
      <p className="aw-note">
        In Arabic, athar is the mark something leaves behind. Light, used precisely, leaves one on
        every space it touches.
      </p>
    </section>
  );
}
