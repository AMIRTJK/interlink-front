import { ArrowRight } from "lucide-react";
import { T } from "../theme/tokens";
import { SUBMODULES, tint } from "./administrationHomeModel";

interface IProps {
  m: (typeof SUBMODULES)[number];
  onOpen: (route: string) => void;
}

export function AdministrationSubmoduleCard({ m, onOpen }: IProps) {
  return (
    <div
        onClick={() => onOpen(m.route)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onOpen(m.route);
      }}
      className="ui-glass ui-glass--forced"
      style={{
        background: T.surface,
        borderRadius: 14,
        border: `1px solid ${T.border}`,
        padding: "24px 24px 20px",
        cursor: "pointer",
        boxShadow: T.shadow,
        transition: "box-shadow 0.18s, border-color 0.18s",
        display: "flex",
        flexDirection: "column",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          T.shadowMd;
        (e.currentTarget as HTMLDivElement).style.borderColor =
          tint(m.accent, 40);
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = T.shadow;
        (e.currentTarget as HTMLDivElement).style.borderColor =
          T.border;
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          background: tint(m.accent, 14),
          color: m.accent,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
        }}
      >
        {m.icon}
      </div>
      <h3
        style={{
          margin: "0 0 6px",
          fontSize: 17,
          fontWeight: 700,
          color: T.textPrimary,
          letterSpacing: "-0.01em",
        }}
      >
        {m.title}
      </h3>
      <p
        style={{
          margin: "0 0 18px",
          fontSize: 13,
          lineHeight: 1.6,
          color: T.textSecondary,
          flex: 1,
        }}
      >
        {m.description}
      </p>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: m.accent,
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        <span>Перейти</span>
        <ArrowRight size={15} />
      </div>
    </div>
  );
}
