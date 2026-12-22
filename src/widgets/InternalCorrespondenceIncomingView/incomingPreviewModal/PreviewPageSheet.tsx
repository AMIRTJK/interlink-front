import React from "react";
import { If, Tooltip } from "@shared/ui";
import {
  contentStyle,
  CONTENT_CLASS,
  PAGE_WIDTH,
  PAGE_HEIGHT,
  PAGE_PAD_H,
  PAGE_PAD_V,
} from "@entities/correspondence";
import type { TIncomingPreviewState } from "./useIncomingPreviewState";

interface IProps {
  state: TIncomingPreviewState;
  pageHtml: string;
  idx: number;
  fontSize: number;
}

export const PreviewPageSheet: React.FC<IProps> = ({
  state,
  pageHtml,
  idx,
  fontSize,
}) => {
  return (
    <div
      style={{
        width: PAGE_WIDTH,
        height: PAGE_HEIGHT,
        transform: `scale(${state.zoom})`,
        transformOrigin: "top left",
        transition: "transform 0.15s ease",
      }}
    >
      <div
        className="ui-doc-paper"
        style={{
          position: "relative",
          width: PAGE_WIDTH,
          height: PAGE_HEIGHT,
          background: "white",
          boxShadow: "0 4px 32px rgba(0,0,0,0.12)",
          padding: `${PAGE_PAD_V}px ${PAGE_PAD_H}px`,
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        <div
          className={CONTENT_CLASS}
          style={{ ...contentStyle(fontSize), height: "100%" }}
          dangerouslySetInnerHTML={{ __html: pageHtml }}
        />

        <If
          is={Boolean(
            state.stamp &&
              state.stamp.pageIndex === idx &&
              state.stamp.html
          )}
        >
          <Tooltip title="Нажмите, чтобы посмотреть в полном размере">
            <div
              onClick={(e) => {
                const src = e.currentTarget
                  .querySelector("img")
                  ?.getAttribute("src");
                if (src) state.setZoomedStampSrc(src);
              }}
              style={{
                position: "absolute",
                left: PAGE_PAD_H + (state.stamp?.x ?? 0),
                top: PAGE_PAD_V + (state.stamp?.y ?? 0),
                width: state.stamp?.width,
                height: "auto",
                overflow: "hidden",
                cursor: "zoom-in",
                zIndex: 50,
              }}
              dangerouslySetInnerHTML={{
                __html: state.stamp?.html || "",
              }}
            />
          </Tooltip>
        </If>

        <span
          style={{
            position: "absolute",
            bottom: 24,
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 11,
            color: "#94a3b8",
            fontFamily: "system-ui, sans-serif",
            userSelect: "none",
            pointerEvents: "none",
          }}
        >
          Страница {idx + 1} из {state.sheets.length}
        </span>
      </div>
    </div>
  );
};
