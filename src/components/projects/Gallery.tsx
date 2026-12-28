"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { AssetImage } from "@/content/types";
import { asset } from "@/lib/assets";

const SWIPE_PX = 40;

export function Gallery({ images }: { images: AssetImage[] }) {
  const [current, setCurrent] = useState(0);
  // neighbours load once the visitor shows interest, so stepping through feels immediate
  const [preload, setPreload] = useState(false);
  const thumbs = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const count = images.length;
  const wrap = (index: number) => (index + count) % count;
  const mounted = preload ? [wrap(current - 1), current, wrap(current + 1)] : [current];

  function show(index: number) {
    const next = wrap(index);
    setCurrent(next);
    thumbs.current?.children[next].scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") show(current + 1);
    else if (event.key === "ArrowLeft") show(current - 1);
  }
  function onTouchStart(event: TouchEvent) {
    setPreload(true);
    touchX.current = event.touches[0].clientX;
  }
  function onTouchEnd(event: TouchEvent) {
    if (touchX.current === null) return;
    const distance = event.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(distance) > SWIPE_PX) show(current + (distance < 0 ? 1 : -1));
  }

  return (
    <div
      onKeyDown={onKeyDown}
      onPointerEnter={() => setPreload(true)}
      onFocus={() => setPreload(true)}
    >
      <div className="ph on gmain" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {images.map(
          (image, i) =>
            mounted.includes(i) && (
              <Image
                key={image.src}
                className="gm"
                src={asset(image.src)}
                alt={i === current ? image.alt : ""}
                aria-hidden={i !== current}
                data-current={i === current || undefined}
                fill
                sizes="(max-width: 920px) 100vw, 680px"
                quality={85}
                loading="eager"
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
      <div className="thumbs" ref={thumbs}>
        {images.map((image, i) => (
          <button
            key={image.src}
            className="ph th"
            type="button"
            aria-pressed={i === current}
            aria-label={`Show image ${i + 1}`}
            onClick={() => show(i)}
          >
            <Image src={asset(image.src)} alt="" fill sizes="84px" />
          </button>
        ))}
      </div>
    </div>
  );
}
