import React from "react";
import { X, Check, Clock } from "lucide-react";
import { PreviewApprover } from "./incomingPreviewModalModel";

interface IProps {
  activeApprover: PreviewApprover | null;
  onClose: () => void;
}

export const PreviewActiveApproverPopover: React.FC<IProps> = ({
  activeApprover,
  onClose,
}) => {
  if (!activeApprover) return null;

  return (
    <div
      className="ui-glass-overlay"
      style={{
        position: "absolute",
        top: 110,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 10,
        background: "var(--icvp-surface)",
        borderRadius: 16,
        boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
        border: "1px solid var(--icvp-border)",
        padding: 16,
        width: 260,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        aria-label="Закрыть"
        type="button"
        onClick={onClose}
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          color: "#94a3b8",
          display: "flex",
        }}
      >
        <X size={16} />
      </button>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 12,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: activeApprover.gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          {activeApprover.initials}
        </div>
        <div>
          <p
            style={{
              fontWeight: 600,
              fontSize: 13,
              color: "var(--icvp-text)",
              margin: 0,
            }}
          >
            {activeApprover.name}
          </p>
          <span
            style={{
              fontSize: 10,
              background: "var(--icvp-bg-muted)",
              color: "var(--icvp-text-3)",
              borderRadius: 20,
              padding: "2px 8px",
            }}
          >
            {activeApprover.role}
          </span>
        </div>
      </div>
      {activeApprover.signed ? (
        <div
          style={{
            background: "var(--icvp-success-bg)",
            border: "1px solid var(--icvp-success-border)",
            borderRadius: 10,
            padding: "10px 12px",
            display: "flex",
            gap: 8,
          }}
        >
          <Check size={18} style={{ color: "#16a34a", flexShrink: 0 }} />
          <div>
            <p
              style={{
                fontSize: 9,
                fontWeight: 700,
                color: "var(--icvp-success-text)",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                margin: "0 0 2px",
              }}
            >
              ЭЦП подпись • Действительна
            </p>
            <p
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "var(--icvp-text)",
                margin: "0 0 2px",
              }}
            >
              {activeApprover.name}
            </p>
            <p style={{ fontSize: 9, color: "var(--icvp-text-4)", margin: "0 0 2px" }}>
              {activeApprover.date}
            </p>
            <p
              style={{
                fontFamily: "monospace",
                fontSize: 8,
                color: "#94a3b8",
                margin: 0,
              }}
            >
              {activeApprover.cert}
            </p>
          </div>
        </div>
      ) : (
        <div
          style={{
            background: "var(--icvp-warning-bg)",
            border: "1px solid var(--icvp-warning-border)",
            borderRadius: 10,
            padding: "10px 12px",
            display: "flex",
            gap: 8,
            alignItems: "center",
          }}
        >
          <Clock size={18} style={{ color: "#d97706" }} />
          <p
            style={{
              fontSize: 12,
              fontWeight: 500,
              color: "var(--icvp-warning-text)",
              margin: 0,
            }}
          >
            Ожидает подписи
          </p>
        </div>
      )}
    </div>
  );
};
