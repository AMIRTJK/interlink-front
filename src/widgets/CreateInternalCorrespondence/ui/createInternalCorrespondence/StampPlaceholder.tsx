import { useMemo, type MouseEvent, type RefObject } from "react";

import { Tooltip } from "@shared/ui";

import {
  buildFallbackCertSerial,
  buildFallbackCertValidity,
  formatDSStampDate,
} from "../../lib/utils";
import { DSStamp } from "../DSStamp";

interface IProps {
  stampRef: RefObject<HTMLDivElement | null>;
  onMouseDown: (e: MouseEvent) => void;
  onResizeMouseDown: (e: MouseEvent) => void;
  marginLeft: number;
  pagePadV: number;
  stampPos: { x: number; y: number };
  stampSize: { width: number; height: number };
  signerName: string;
  signerInitials: string;
}

export const StampPlaceholder = ({
  stampRef,
  onMouseDown,
  onResizeMouseDown,
  marginLeft,
  pagePadV,
  stampPos,
  stampSize,
  signerName,
  signerInitials,
}: IProps) => {
  const placeholderStampMeta = useMemo(
    () => ({
      certSerial: buildFallbackCertSerial(signerInitials),
      signedAt: formatDSStampDate(),
      validUntil: buildFallbackCertValidity(),
    }),
    [signerInitials],
  );

  return (
    <Tooltip title="Перетащите, чтобы выбрать место для ЭЦП">
      <div
        ref={stampRef}
        onMouseDown={onMouseDown}
        style={{
          position: "absolute",
          // stampPos хранится в координатах редактора; placeholder —
          // потомок холста страницы, поэтому добавляем поля страницы,
          // чтобы он визуально совпал с местом будущей печати.
          left: marginLeft + stampPos.x,
          top: pagePadV + stampPos.y,
          width: stampSize.width,
          height: stampSize.height,
          zIndex: 50,
          cursor: "move",
          userSelect: "none",
          borderRadius: 8,
          boxShadow: "0 0 0 2px rgb(var(--th-accent-rgb)/0.45)",
        }}
      >
        <DSStamp
          name={signerName}
          certSerial={placeholderStampMeta.certSerial}
          signedAt={placeholderStampMeta.signedAt}
          validUntil={placeholderStampMeta.validUntil}
        />
        {/* Угловой маркер масштабирования (только при размещении,
            до подписания). На вшитый/печатный штамп не влияет —
            это лишь аффорданс редактора. */}
        <Tooltip title="Потяните, чтобы изменить размер ЭЦП">
          <div
            onMouseDown={onResizeMouseDown}
            style={{
              position: "absolute",
              right: -6,
              bottom: -6,
              width: 14,
              height: 14,
              borderRadius: 3,
              background: "var(--th-accent-500)",
              border: "2px solid #fff",
              boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
              cursor: "nwse-resize",
              zIndex: 51,
            }}
          />
        </Tooltip>
      </div>
    </Tooltip>
  );
};
