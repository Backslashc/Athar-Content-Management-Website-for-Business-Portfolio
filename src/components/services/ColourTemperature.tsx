"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { kelvinImage } from "@/content/services";
import { asset } from "@/lib/assets";
import { createRegrade, kelvinToRgb } from "@/lib/webgl/kelvin";

const MIN = 2200;
const MAX = 5000;
const PRESETS = [2200, 2700, 3000, 3500, 4000, 5000];

/** Each band runs up to, but not including, `below`. */
const bands = [
  {
    below: 2500,
    name: "Amber",
    spaces: "Candlelit ambience: lounges, fine dining and heritage facades at night.",
  },
  { below: 2850, name: "Warm white", spaces: "Homes, bedrooms, living rooms and hotel rooms." },
  {
    below: 3250,
    name: "Soft warm",
    spaces: "Kitchens, hotel lobbies, restaurants and boutique retail.",
  },
  {
    below: 3750,
    name: "Neutral warm",
    spaces: "Reception areas, showrooms and welcoming offices.",
  },
  {
    below: 4400,
    name: "Neutral",
    spaces: "Offices, classrooms and clinics, where clarity matters.",
  },
  {
    below: Infinity,
    name: "Cool daylight",
    spaces: "Examination rooms, laboratories and technical spaces.",
  },
];

const scale = Array.from({ length: (MAX - MIN) / 400 + 1 }, (_, i) => {
  const channels = kelvinToRgb(MIN + i * 400).map((v) => Math.round(v * 255));
  return `rgb(${channels.join(",")})`;
});

export function ColourTemperature() {
  const [kelvin, setKelvin] = useState(3000);
  const photo = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const regrade = useRef<ReturnType<typeof createRegrade>>(null);
  const current = useRef(kelvin);
  const band = bands.find(({ below }) => kelvin < below)!;

  useEffect(() => {
    regrade.current = createRegrade(canvas.current!, photo.current!, current.current);
    canvas.current!.hidden = !regrade.current;
    return () => regrade.current?.destroy();
  }, []);

  function change(next: number) {
    setKelvin(next);
    current.current = next;
    regrade.current?.setKelvin(next);
  }

  return (
    <div className="kel">
      <p className="eyebrow">Colour temperature</p>
      <h2 className="h2">Every space has its own warmth.</h2>
      <div className="kel-grid">
        <div className="kel-stage">
          <Image
            ref={photo}
            src={asset(kelvinImage.src)}
            alt={kelvinImage.alt}
            fill
            sizes="(max-width: 920px) 100vw, 60vw"
            quality={85}
          />
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <div>
          <output className="kel-value" htmlFor="kelvin">
            {kelvin}K
          </output>
          <h3 className="kel-name">{band.name}</h3>
          <p className="kel-spaces">{band.spaces}</p>
          <label className="kel-lbl" htmlFor="kelvin">
            Drag to change the colour temperature
          </label>
          <input
            className="kel-range"
            id="kelvin"
            type="range"
            min={MIN}
            max={MAX}
            step={50}
            value={kelvin}
            onChange={(event) => change(Number(event.target.value))}
          />
          <div
            className="kel-bar"
            style={{ background: `linear-gradient(90deg,${scale.join(",")})` }}
            aria-hidden="true"
          />
          <div className="kel-chips">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={preset === kelvin}
                onClick={() => change(preset)}
              >
                {preset}K
              </button>
            ))}
          </div>
          <p className="lab-note">Typical uses. Every project is assessed on its own.</p>
        </div>
      </div>
    </div>
  );
}
