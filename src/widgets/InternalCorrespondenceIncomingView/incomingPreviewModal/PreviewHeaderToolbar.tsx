import React from "react";
import { X, Plus, Minus } from "lucide-react";

interface IProps {
  subject: string;
  inboundNumber: string;
  scaleInput: string;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onScaleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onScaleInputFocus: () => void;
  onScaleInputBlur: () => void;
  onScaleInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onClose: () => void;
}

export const PreviewHeaderToolbar: React.FC<IProps> = ({
  subject,
  inboundNumber,
  scaleInput,
  onZoomOut,
  onZoomIn,
  onScaleInputChange,
  onScaleInputFocus,
  onScaleInputBlur,
  onScaleInputKeyDown,
  onClose,
}) => {
  return (
    <div
      style={{
        background: "var(--icvp-surface)",
        borderBottom: "1px solid var(--icvp-border)",
        padding: "12px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          flex: 1,
          minWidth: 0,
        }}
      >
        <span
          style={{
            fontWeight: 700,
            fontSize: 14,
            color: "var(--icvp-text)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {subject || "Без темы"}
        </span>
        <span
          style={{
            fontFamily: "monospace",
            fontSize: 11,
            background: "var(--icvp-bg-muted)",
            border: "1px solid var(--icvp-border)",
            color: "var(--icvp-text-3)",
            padding: "2px 10px",
            borderRadius: 20,
            flexShrink: 0,
          }}
        >
          {inboundNumber}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <button
          aria-label="Уменьшить"
          type="button"
          onClick={onZoomOut}
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            border: "1px solid var(--icvp-border)",
            background: "var(--icvp-surface)",
            cursor: "pointer",
            color: "var(--icvp-text-4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Minus size={15} />
        </button>
        <input
          type="text"
          value={scaleInput}
          onChange={onScaleInputChange}
          onFocus={onScaleInputFocus}
          onBlur={onScaleInputBlur}
          onKeyDown={onScaleInputKeyDown}
          style={{
            fontFamily: "monospace",
            fontSize: 12,
            color: "var(--icvp-text-3)",
            width: 44,
            textAlign: "center",
            background: "transparent",
            border: "none",
            outline: "none",
            borderRadius: 4,
            padding: "2px 0",
          }}
          className="focus:bg-slate-50 focus:ring-1 focus:ring-slate-200 transition-colors dark:focus:bg-th-high dark:focus:ring-th-high"
        />
        <button
          aria-label="Увеличить"
          type="button"
          onClick={onZoomIn}
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            border: "1px solid var(--icvp-border)",
            background: "var(--icvp-surface)",
            cursor: "pointer",
            color: "var(--icvp-text-4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Plus size={15} />
        </button>
        <div
          style={{
            width: 1,
            height: 18,
            background: "var(--icvp-bg-strong)",
            margin: "0 4px",
          }}
        />
        <button
          aria-label="Закрыть"
          type="button"
          onClick={onClose}
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: "none",
            background: "var(--icvp-bg-muted)",
            cursor: "pointer",
            color: "var(--icvp-text-4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};
