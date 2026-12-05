import "server-only";
import { Fragment } from "react";
import { formatTestingSystem } from "@/lib/exec/testing-system";

export default function TestingSystem({ info }: { info: string | null }) {
  const specs = formatTestingSystem(info);
  if (!specs.length) return null;

  return (
    <footer id="testesanas-sistema" lang="lv" className="px-3 text-xs leading-relaxed text-default-600">
      <p>
        <span className="font-medium">Testēšanas sistēma:</span>
        {specs.map((spec, index) => (
          <Fragment key={spec}>
            {" "}<span className="inline-block max-w-full wrap-anywhere">{index > 0 && "· "}{spec}</span>
          </Fragment>
        ))}
      </p>
    </footer>
  );
}
