import { cn } from "@shared/lib";

interface IProps {
  pageCount: number;
  currentPage: number;
  thumbs: string[];
  pageWidth: number;
  pageHeight: number;
  thumbScale: number;
  fontSize: number;
  onGo: (index: number) => void;
}

export const NavigationPagesTab = ({
  pageCount,
  currentPage,
  thumbs,
  pageWidth,
  pageHeight,
  thumbScale,
  fontSize,
  onGo,
}: IProps) => (
    <div className="flex flex-col items-center gap-3 py-1">
      {Array.from({ length: pageCount }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Страница ${i + 1}`}
          onClick={() => onGo(i)}
          className="cursor-pointer flex flex-col items-center gap-1 group"
        >
          <div
            className={cn(
              "ui-doc-paper relative overflow-hidden bg-white border rounded-md transition-all",
              currentPage === i
                ? "border-th-accent-500 ring-2 ring-th-accent-200"
                : "border-slate-200 group-hover:border-slate-400",
            )}
            style={{
              width: pageWidth * thumbScale,
              height: pageHeight * thumbScale,
            }}
          >
            <div
              aria-hidden="true"
              className="ui-doc-ink"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: pageWidth,
                height: pageHeight,
                transform: `scale(${thumbScale})`,
                transformOrigin: "top left",
                fontFamily: "Times New Roman, serif",
                fontSize,
                lineHeight: 1.8,
                color: "#1e293b",
                pointerEvents: "none",
              }}
              dangerouslySetInnerHTML={{ __html: thumbs[i] || "" }}
            />
          </div>
          <span
            className={cn(
              "text-[10px] font-semibold tabular-nums",
              currentPage === i ? "text-th-accent-600" : "text-slate-400",
            )}
          >
            {i + 1}
          </span>
        </button>
      ))}
    </div>
);
