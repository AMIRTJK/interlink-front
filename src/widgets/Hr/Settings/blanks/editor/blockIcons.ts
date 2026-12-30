import { Image, ListChecks, Minus, PenLine, Type, type LucideIcon } from "lucide-react";
import type { TBlockType } from "../model";

export const BLOCK_ICONS: Record<TBlockType, LucideIcon> = {
  text: Type,
  image: Image,
  requisites: ListChecks,
  line: Minus,
  signature: PenLine,
};
