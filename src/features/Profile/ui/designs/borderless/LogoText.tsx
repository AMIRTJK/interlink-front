import { cn } from "@shared/lib";
import { GLYPH_HEIGHT, GLYPH_STROKE, layoutLogoText } from "./logoGlyphs";

interface IProps {
  text: string;
  /** Высота и цвет: `h-4 text-zinc-700`. */
  className?: string;
}

/** Надпись буквами логотипа. Для скринридера текст даёт родитель. */
export const LogoText = ({ text, className }: IProps) => {
  const { width, glyphs } = layoutLogoText(text);

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${GLYPH_HEIGHT}`}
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
