"use client";

import { useEffect, useRef, useState } from "react";
import { createTechniqueWall, type Technique } from "@/lib/webgl/wall";

const techniques: { id: Technique; label: string; text: string }[] = [
  {
    id: "grazing",
    label: "Grazing",
    text: "Light from very close to the surface, so every joint and texture casts a shadow.",
  },
  {
    id: "washing",
    label: "Wall washing",
    text: "Even light across the whole surface, so the wall reads calm and continuous.",
  },
  {
    id: "linear",
    label: "Concealed linear",
    text: "A hidden profile lets the surface glow without showing the source. Move across to dim it.",
  },
  {
    id: "uplight",
    label: "Uplighting",
    text: "In ground fixtures throw light upward, giving walls, columns and facades their height.",
  },
];

export function TechniqueLab() {
  const [selected, setSelected] = useState(techniques[0]);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wall = useRef<ReturnType<typeof createTechniqueWall>>(null);
  const technique = useRef(selected.id);

  useEffect(() => {
    wall.current = createTechniqueWall(canvas.current!, technique.current);
    stage.current!.hidden = !wall.current;
    return () => wall.current?.destroy();
  }, []);

  function select(next: (typeof techniques)[number]) {
    setSelected(next);
    technique.current = next.id;
    wall.current?.setTechnique(next.id);
  }

  return (
    <div className="lab">
      <div className="lab-tabs" role="group" aria-label="Lighting techniques">
        {techniques.map((item) => (
          <button
            key={item.id}
            className="lab-t"
            type="button"
            aria-pressed={item === selected}
            onClick={() => select(item)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="lab-stage" ref={stage}>
        <canvas
          ref={canvas}
          role="img"
          aria-label="A stone wall lit with the selected technique. Move across it to move the light."
        />
        <p className="lab-hint">Move across the wall</p>
      </div>
      <div className="lab-caps" aria-live="polite">
        <p>{selected.text}</p>
      </div>
      <p className="lab-note">A live demonstration rendered in your browser, not a photograph.</p>
    </div>
  );
}
