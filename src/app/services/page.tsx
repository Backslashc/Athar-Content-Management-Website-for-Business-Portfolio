import type { Metadata } from "next";
import Image from "next/image";
import { Photo } from "@/components/Photo";
import { ColourTemperature } from "@/components/services/ColourTemperature";
import { MixedTemperatures } from "@/components/services/MixedTemperatures";
import { TechniqueLab } from "@/components/services/TechniqueLab";
import { partners, sectors, services } from "@/content/services";
import { asset } from "@/lib/assets";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <div className="page">
      <section className="band page-top">
        <div className="wrap">
          <p className="eyebrow">Services</p>
          <h1 className="h1">From intention to illumination.</h1>
          <TechniqueLab />
          <ColourTemperature />
          <MixedTemperatures />
          <div className="g2 svc">
            {services.map(({ title, text, items }, i) => (
              <details className="svc-c" key={title} open={i === 0}>
                <summary>
                  <span className="n">0{i + 1}</span>
                  <span>{title}</span>
                </summary>
                <p>{text}</p>
                <ul>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="band band-joined">
        <div className="wrap">
          <h2 className="eyebrow">Sectors</h2>
          <div className="secs">
            {sectors.map(({ title, image }) => (
              <figure className="sec" key={title}>
                <Photo image={image} sizes="(max-width: 920px) 100vw, 600px" />
                <figcaption>
                  <h3>{title}</h3>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="band partners">
        <div className="wrap">
          <p className="eyebrow">Partners</p>
          <h2 className="h2">Selected with purpose.</h2>
          <ul className="gl">
            {partners.map(({ name, country, logo }) => (
              <li className="lg" key={name}>
                {logo ? (
                  <Image src={asset(logo.src)} alt={name} width={logo.width} height={logo.height} />
                ) : (
                  <span className="bn">{name}</span>
                )}
                <span className="c">{country}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
