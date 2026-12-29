import "server-only";

import { formatDate } from "@/lib/datetime";
import { logoOn } from "@/lib/logo-day";
import drawings from "./logo-drawings.json";

/** Today's logo without the name, drawn for 24 pixels. See docs/logo.md. */
export default function LogoIcon() {
  return (
    // overflow-visible, because some special days are taller than the icon, and
    // Firefox cuts a pixel off the edge when the icon starts between two pixels.
    <svg aria-hidden className="overflow-visible" height={24} viewBox="0 0 24 24" width={24}>
      {drawings[logoOn(formatDate(new Date()))].map(([fill, path], index) => (
        <path key={index} d={path} fill={fill} />
      ))}
    </svg>
  );
}
