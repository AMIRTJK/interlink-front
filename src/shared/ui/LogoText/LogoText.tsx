import { cn } from "@shared/lib";
import { GLYPH_HEIGHT, GLYPH_STROKE, layoutLogoText } from "./model";

interface IProps {
  text: string;
  /** Просвет между знаками в единицах знака (его высота 109). */
  letterGap?: number;
  /** Край, к которому прижата надпись, когда ей не хватает ширины и она сжимается. */
  align?: "start" | "center";
  /** Высота и цвет: `h-4 text-zinc-700`. */
  className?: string;
}

/** Надпись буквами логотипа. Для скринридера текст даёт родитель. */
export const LogoText = ({ text, letterGap, align = "center", className }: IProps) => {
  const { width, glyphs } = layoutLogoText(text, letterGap);

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${GLYPH_HEIGHT}`}
      preserveAspectRatio={align === "start" ? "xMinYMid meet" : "xMidYMid meet"}
      fill="none"
      stroke="currentColor"
      strokeWidth={GLYPH_STROKE}
      className={cn("block w-auto max-w-full overflow-hidden", className)}
    >
      {glyphs.map(({ x, path }) => (
        <path key={x} d={path} transform={`translate(${x} 0)`} />
      ))}
    </svg>
  );
};
