import { asset } from "@/lib/assets";

/** The brand pattern, laid faintly over an amber band. */
export function Pattern() {
  return (
    <div
      className="pat"
      style={{ backgroundImage: `url("${asset("images/brand/pattern.svg")}")` }}
      aria-hidden="true"
    />
  );
}
