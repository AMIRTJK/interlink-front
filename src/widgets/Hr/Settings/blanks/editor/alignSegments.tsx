import { TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide-react";
import type { ISegment } from "../../common";
import type { TBlockAlign } from "../model";
import { ALIGN_LABELS } from "./labels";

export const ALIGN_SEGMENTS: ISegment<TBlockAlign>[] = [
  { value: "left", label: ALIGN_LABELS.left, icon: <TextAlignStart size={14} />, isIconOnly: true },
  {
    value: "center",
    label: ALIGN_LABELS.center,
    icon: <TextAlignCenter size={14} />,
    isIconOnly: true,
  },
  { value: "right", label: ALIGN_LABELS.right, icon: <TextAlignEnd size={14} />, isIconOnly: true },
];
