import type { SVGProps } from "react";
import {
  ARABIC_PATH,
  ARABIC_VIEWBOX,
  LOCKUP_LATIN_PATHS,
  LOCKUP_VIEWBOX,
  WORDMARK_PATHS,
  WORDMARK_VIEWBOX,
} from "./logo-paths";

const artwork = {
  wordmark: { viewBox: WORDMARK_VIEWBOX, paths: WORDMARK_PATHS },
  arabic: { viewBox: ARABIC_VIEWBOX, paths: [ARABIC_PATH] },
  lockup: { viewBox: LOCKUP_VIEWBOX, paths: [...LOCKUP_LATIN_PATHS, ARABIC_PATH] },
};

type Props = SVGProps<SVGSVGElement> & { variant?: keyof typeof artwork };

/** Takes the current text colour. */
export function Logo({ variant = "wordmark", ...props }: Props) {
  const { viewBox, paths } = artwork[variant];
  return (
    <svg viewBox={viewBox} fill="currentColor" {...props}>
      {paths.map((d) => (
        <path key={d.slice(0, 24)} d={d} />
      ))}
    </svg>
  );
}
