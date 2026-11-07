import type { CSSProperties, ReactNode } from "react";
import { hueFromText, initials } from "@/lib/format";

/** A generated tile standing in for a photo. Faculty photos are not used. */
export function FacultyThumb({ name, children }: { name: string; children?: ReactNode }) {
  const style = { "--hue": hueFromText(name) } as CSSProperties;

  return (
    <span className="thumb" style={style}>
      <span className="thumb-letters" aria-hidden="true">
        {initials(name)}
      </span>
      {children}
    </span>
  );
}
