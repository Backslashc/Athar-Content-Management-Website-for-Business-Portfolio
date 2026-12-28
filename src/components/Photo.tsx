import Image from "next/image";
import type { ReactNode } from "react";
import type { AssetImage } from "@/content/types";
import { asset } from "@/lib/assets";

type Props = { image: AssetImage; sizes: string; children?: ReactNode };

/** A cropped photograph that brightens on hover. The surrounding section sets its aspect ratio. */
export function Photo({ image, sizes, children }: Props) {
  return (
    <div className="ph">
      <Image src={asset(image.src)} alt={image.alt} fill sizes={sizes} />
      {children}
    </div>
  );
}
