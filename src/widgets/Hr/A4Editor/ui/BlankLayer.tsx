import type { Ref } from "react";
import type { IBlank } from "../../Settings/blanks/model";
import { A4Sheet } from "../../Settings/blanks/sheet";

/** Бланк под текстом первого листа; ui-doc-ink переворачивает его в тёмной теме. */
export const BlankLayer = ({ ref, blank }: { ref: Ref<HTMLDivElement>; blank: IBlank }) => (
  <div
    ref={ref}
    className="hr-a4-blank ui-doc-ink pointer-events-none absolute inset-x-0 top-0 select-none"
  >
    <A4Sheet blank={blank} />
  </div>
);
