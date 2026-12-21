import { Clock } from "lucide-react";
import { If } from "@shared/ui";
import { PreviewApprover } from "./incomingPreviewModalModel";

interface IProps {
  approver: PreviewApprover;
}

export const PreviewApproverCard = ({ approver: a }: IProps) => (
  <div
    style={{
      background: "var(--icvp-bg-subtle)",
      border: "1px solid var(--icvp-border)",
      borderRadius: 12,
      padding: 12,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginBottom: 8,
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: a.gradient,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: 10,
          fontWeight: 700,
        }}
      >
        {a.initials}
      </div>
      <div>
        <p
          style={{
            fontWeight: 600,
            fontSize: 12,
            color: "var(--icvp-text)",
            margin: 0,
          }}
        >
          {a.name}
        </p>
        <p style={{ fontSize: 10, color: "var(--icvp-text-4)", margin: 0 }}>
          {a.role}
        </p>
      </div>
    </div>
    <If is={a.signed}>
      <div
        style={{
          background: "var(--icvp-success-bg)",
          border: "1px solid var(--icvp-success-border)",
          borderRadius: 8,
          padding: "8px 10px",
          fontSize: 10,
        }}
      >
        <p
          style={{
            color: "var(--icvp-success-text)",
            fontWeight: 700,
            margin: "0 0 2px",
            textTransform: "uppercase",
            fontSize: 9,
            letterSpacing: "0.08em",
          }}
        >
          ЭЦП действительна
        </p>
        <p
          style={{
            color: "var(--icvp-text)",
            fontWeight: 600,
            margin: "0 0 2px",
          }}
        >
          {a.name}
        </p>
        <p style={{ color: "var(--icvp-text-4)", margin: "0 0 2px" }}>
          {a.date}
        </p>
        <p
          style={{
            fontFamily: "monospace",
            color: "#94a3b8",
            fontSize: 8,
            margin: 0,
          }}
        >
          {a.cert}
        </p>
      </div>
    </If>
    <If is={!a.signed}>
      <div
        style={{
          background: "var(--icvp-warning-bg)",
          border: "1px solid var(--icvp-warning-border)",
          borderRadius: 8,
          padding: "8px 10px",
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Clock size={13} style={{ color: "#d97706" }} />
        <span
          style={{
            fontSize: 11,
            color: "var(--icvp-warning-text)",
            fontWeight: 500,
          }}
        >
          Ожидает подписи
        </span>
      </div>
    </If>
  </div>
);
