"use client";

import Image from "next/image";
import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import type { AssetImage } from "@/content/types";
import { asset } from "@/lib/assets";

const DRAG_START_PX = 6;

type Props = { images: AssetImage[]; current: number; onSelect: (index: number) => void };

/** The row of small images. A mouse can hold and slide it; touch screens scroll it natively. */
export function ThumbStrip({ images, current, onSelect }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; scroll: number; active: boolean } | null>(null);
  const dragged = useRef(false);

  // keeps the current thumbnail in view; `scrollIntoView` would also move the page
  useEffect(() => {
    const box = strip.current!;
    const view = box.getBoundingClientRect();
    const thumb = box.children[current].getBoundingClientRect();
    if (thumb.left < view.left) box.scrollLeft += thumb.left - view.left;
    else if (thumb.right > view.right) box.scrollLeft += thumb.right - view.right;
  }, [current]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    dragged.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft, active: false };
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    if (!event.buttons) return endDrag(event); // released outside before the drag began
    const distance = event.clientX - drag.current.x;
    if (!drag.current.active) {
      if (Math.abs(distance) < DRAG_START_PX) return;
      drag.current.active = true;
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.drag = "active";
    }
    event.currentTarget.scrollLeft = drag.current.scroll - distance;
  }
  function endDrag(event: PointerEvent<HTMLDivElement>) {
    drag.current = null;
    delete event.currentTarget.dataset.drag;
  }
  /** Letting go after a slide is not a click on the thumbnail under the mouse. */
  function onClickCapture(event: MouseEvent) {
    if (!dragged.current) return;
    dragged.current = false;
    event.stopPropagation();
  }

  return (
    <div
      className="thumbs"
      ref={strip}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={onClickCapture}
    >
      {images.map((image, i) => (
        <button
          key={image.src}
          className="ph th"
          type="button"
          aria-pressed={i === current}
          aria-label={`Show image ${i + 1}`}
          onClick={() => onSelect(i)}
        >
          <Image src={asset(image.src)} alt="" fill sizes="84px" loading="eager" draggable={false} />
        </button>
      ))}
    </div>
  );
}
