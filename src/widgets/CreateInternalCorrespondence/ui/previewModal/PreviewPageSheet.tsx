import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import {
  DSStamp,
  CONTENT_CLASS,
  PAGE_PAD_H,
  PAGE_PAD_V,
} from "@entities/correspondence";
import { type IPreviewStamp } from "./model";

interface IProps {
  currentPage: number;
  sheets: string[];
  usingProvidedPages: boolean;
  contentStyle: CSSProperties;
  activeStamp: IPreviewStamp | null;
  stampSignerName: string;
  stampCertSerial: string;
  stampSignedAt: string;
  stampValidUntil: string;
}

export const PreviewPageSheet = ({
  currentPage,
  sheets,
  usingProvidedPages,
  contentStyle: CONTENT_STYLE,
  activeStamp,
  stampSignerName,
  stampCertSerial,
  stampSignedAt,
  stampValidUntil,
}: IProps) => (
<motion.div
  key={currentPage}
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.15 }}
  className="ui-doc-paper bg-white shadow-2xl border border-slate-300 w-full h-full"
  style={{
    padding: usingProvidedPages
      ? 0
      : `${PAGE_PAD_V}px ${PAGE_PAD_H}px`,
    position: "relative",
    boxSizing: "border-box",
    overflow: "hidden",
  }}
>
  {usingProvidedPages ? (
    <div
      className={CONTENT_CLASS}
      style={{
        ...CONTENT_STYLE,
        position: "absolute",
        inset: 0,
      }}
      dangerouslySetInnerHTML={{
        __html: sheets[currentPage] || "",
      }}
    />
  ) : sheets[currentPage] ? (
    <div
      className={CONTENT_CLASS}
      style={{ ...CONTENT_STYLE, height: "100%" }}
      dangerouslySetInnerHTML={{ __html: sheets[currentPage] }}
    />
  ) : (
    <p
      style={{
        ...CONTENT_STYLE,
        color: "#94a3b8",
        fontStyle: "italic",
      }}
    >
      Текст письма не введён...
    </p>
  )}

  {activeStamp && activeStamp.pageIndex === currentPage && (
    <div
      style={{
        position: "absolute",
        left: PAGE_PAD_H + activeStamp.x,
        top: PAGE_PAD_V + activeStamp.y,
        width: activeStamp.width,
        height: "auto",
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      {activeStamp.html ? (
        <div
          dangerouslySetInnerHTML={{ __html: activeStamp.html }}
        />
      ) : (
        <DSStamp
          name={stampSignerName}
          certSerial={stampCertSerial}
          signedAt={stampSignedAt}
          validUntil={stampValidUntil}
        />
      )}
    </div>
  )}
</motion.div>
);
