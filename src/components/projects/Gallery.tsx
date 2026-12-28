"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import type { AssetImage } from "@/content/types";
import { asset } from "@/lib/assets";
import { prefersReducedMotion } from "@/lib/motion";
import { ThumbStrip } from "./ThumbStrip";

const DRAG_START_PX = 6;
const CHANGE_PX = 40;
const SETTLE_MS = 320; // matches the transition in projects.css
const SLIDE = 1.02; // distance between images in widths, matches projects.css

export function Gallery({ images }: { images: AssetImage[] }) {
  const [current, setCurrent] = useState(0);
  // neighbours load once the visitor shows interest, so stepping through feels immediate
  const [preload, setPreload] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; active: boolean } | null>(null);
  const settling = useRef<{ timer: number; finish: () => void } | null>(null);

  const count = images.length;
  const wrap = (index: number) => (index + count) % count;
  const mounted = preload ? [wrap(current - 1), current, wrap(current + 1)] : [current];

  const show = (index: number) => setCurrent(wrap(index));

  function onKeyDown(event: KeyboardEvent) {
    settling.current?.finish();
    if (event.key === "ArrowRight") show(current + 1);
    else if (event.key === "ArrowLeft") show(current - 1);
  }

  function slideTo(px: number) {
    stage.current?.style.setProperty("--drag", `${px}px`);
  }
  /** Lets the images glide to rest, `step` places along, then makes the one in view current. */
  function settle(step: -1 | 0 | 1) {
    const box = stage.current!;
    const finish = () => {
      clearTimeout(settling.current?.timer);
      settling.current = null;
      if (step) flushSync(() => show(current + step));
      delete box.dataset.drag;
      slideTo(0);
    };
    if (prefersReducedMotion()) return finish();
    box.dataset.drag = "settling";
    slideTo(-step * box.clientWidth * SLIDE);
    settling.current = { timer: window.setTimeout(finish, SETTLE_MS), finish };
  }
  function onPointerDown(event: PointerEvent) {
    settling.current?.finish();
    setPreload(true);
    if (count < 2 || event.button !== 0 || !event.isPrimary) return;
    if ((event.target as Element).closest("button")) return;
    drag.current = { x: event.clientX, active: false };
  }
  function onPointerMove(event: PointerEvent) {
    if (!drag.current || !event.isPrimary) return;
    const distance = event.clientX - drag.current.x;
    if (!drag.current.active) {
      if (!event.buttons) {
        drag.current = null; // released outside before the drag began
        return;
      }
      if (Math.abs(distance) < DRAG_START_PX) return;
      drag.current.active = true;
      stage.current!.setPointerCapture(event.pointerId); // keep following outside the image
      stage.current!.dataset.drag = "active";
    }
    slideTo(distance);
  }
  function endDrag(event: PointerEvent) {
    if (!drag.current || !event.isPrimary) return;
    const { x, active } = drag.current;
    drag.current = null;
    if (!active) return;
    const distance = event.clientX - x;
    const changed = event.type === "pointerup" && Math.abs(distance) > CHANGE_PX;
    settle(changed ? (distance < 0 ? 1 : -1) : 0);
  }

  return (
    <div
      onKeyDown={onKeyDown}
      onPointerEnter={() => setPreload(true)}
      onFocus={() => setPreload(true)}
    >
      <div
        className="ph on gmain"
        ref={stage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {images.map(
          (image, i) =>
            mounted.includes(i) && (
              <Image
                key={image.src}
                className="slide"
                src={asset(image.src)}
                alt={i === current ? image.alt : ""}
                aria-hidden={i !== current}
                data-place={i === current ? "current" : i === wrap(current + 1) ? "next" : "previous"}
                fill
                sizes="(max-width: 920px) 100vw, 680px"
                quality={85}
                loading="eager"
                draggable={false}
              />
            ),
        )}
        <button
          className="gnav prev"
          type="button"
          aria-label="Previous image"
          onClick={() => show(current - 1)}
        >
          ‹
        </button>
        <button
          className="gnav next"
          type="button"
          aria-label="Next image"
          onClick={() => show(current + 1)}
        >
          ›
        </button>
        <span className="gcount" aria-live="polite">
          {current + 1} / {count}
        </span>
      </div>
      <ThumbStrip images={images} current={current} onSelect={show} />
    </div>
  );
}
