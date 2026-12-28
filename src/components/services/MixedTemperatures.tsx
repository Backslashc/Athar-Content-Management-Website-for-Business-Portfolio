"use client";

import { useEffect, useRef, useState } from "react";
import { createFixtureWall, type Temperatures } from "@/lib/webgl/wall";

const settings: { label: string; temperatures: Temperatures; text: string }[] = [
  {
    label: "Mixed temperatures",
    temperatures: [2400, 4000, 6500],
    text: "Three fixtures, three temperatures. The wall breaks into patches, and the architecture is lost behind the light.",
  },
  {
    label: "One considered temperature",
    temperatures: [3000, 3000, 3000],
    text: "One temperature, chosen for the space. The wall reads as a single surface, and the architecture leads.",
  },
];

export function MixedTemperatures() {
  const [selected, setSelected] = useState(settings[0]);
  const [shown, setShown] = useState(selected.temperatures);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wall = useRef<ReturnType<typeof createFixtureWall>>(null);
  const temperatures = useRef(selected.temperatures);

  useEffect(() => {
    const box = stage.current!;
    // preparing the wall takes a moment, so it waits until the visitor scrolls toward it
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        wall.current = createFixtureWall(canvas.current!, temperatures.current, setShown);
        box.hidden = !wall.current;
      },
      { rootMargin: "400px" },
    );
    near.observe(box);
    return () => {
      near.disconnect();
      wall.current?.destroy();
      wall.current = null;
    };
  }, []);

  function select(next: (typeof settings)[number]) {
    setSelected(next);
    temperatures.current = next.temperatures;
    wall.current?.setTemperatures(next.temperatures);
  }

  return (
    <div className="mix">
      <p className="eyebrow">One space, one light</p>
      <h2 className="h2">Mixed temperatures break a space apart.</h2>
      <div className="mix-tabs" role="group" aria-label="Compare colour temperatures">
        {settings.map((item) => (
          <button
            key={item.label}
            className="lab-t"
            type="button"
            aria-pressed={item === selected}
            onClick={() => select(item)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="lab-stage mix-stage" ref={stage}>
        <canvas
          ref={canvas}
          role="img"
          aria-label="A stone wall lit by three fixtures; compare mixed and matched colour temperatures."
        />
        {shown.map((temperature, i) => (
          <span key={i} className="mix-k" style={{ left: `${20 + i * 30}%` }}>
            {temperature}K
          </span>
        ))}
      </div>
      <div className="lab-caps" aria-live="polite">
        <p>{selected.text}</p>
      </div>
      <p className="mix-note">
        ATHAR listens to the architecture first. At Mamluki Mosque, one colour temperature was held
        inside and out so the building reads as one composition.
      </p>
    </div>
  );
}
