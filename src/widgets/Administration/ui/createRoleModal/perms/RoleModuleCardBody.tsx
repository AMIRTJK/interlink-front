import { ChevronDown } from "lucide-react";
import { T } from "../../../theme/tokens";
import type { PermModule } from "../../../model";
import { countModuleToggles } from "../createRoleModalModel";
import { RoleSubpermRow } from "./RoleSubpermRow";

interface IProps {
  mod: PermModule;
  mIdx: number;
  isCollapsed: boolean;
  accent: string;
  onToggleCollapsed: (idx: number) => void;
  onSetModuleAll: (idx: number, val: boolean) => void;
  onTogglePerm: (mIdx: number, pIdx: number, spIdx: number) => void;
}

export function RoleModuleCardBody({
  mod,
  mIdx,
  isCollapsed,
  accent,
  onToggleCollapsed,
  onSetModuleAll,
  onTogglePerm,
}: IProps) {
  const { active, total } = countModuleToggles(mod);
  return (
    <>
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      padding: "12px 16px",
      cursor: "pointer",
      background: isCollapsed ? T.bg : T.surface,
    }}
    onClick={() => onToggleCollapsed(mIdx)}
  >
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        minWidth: 0,
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: T.textPrimary,
        }}
      >
        {mod.module}
      </span>
      <span
        style={{
          fontSize: 11,
          color: active > 0 ? accent : T.textSecondary,
          fontWeight: 500,
        }}
      >
        {active} из {total} активно
      </span>
    </div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexShrink: 0,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => onSetModuleAll(mIdx, active < total)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: accent,
          fontSize: 12,
          fontWeight: 600,
          fontFamily: T.font,
          padding: 0,
        }}
      >
        {active < total ? "Выбрать все" : "Снять все"}
      </button>
      <button
        aria-label={isCollapsed ? "Развернуть" : "Свернуть"}
        onClick={() => onToggleCollapsed(mIdx)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 26,
          height: 26,
          borderRadius: 6,
          border: `1px solid ${T.border}`,
          background: T.surface,
          color: T.textSecondary,
          cursor: "pointer",
        }}
      >
        <ChevronDown
          size={13}
          style={{
            transform: isCollapsed
              ? "rotate(-90deg)"
              : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        />
      </button>
    </div>
  </div>
  <div
    style={{
      display: "grid",
      gridTemplateRows: isCollapsed ? "0fr" : "1fr",
      transition: "grid-template-rows 0.2s ease",
    }}
  >
    <div style={{ overflow: "hidden", minHeight: 0 }}>
      <div
        style={{
          borderTop: `1px solid ${T.border}`,
          padding: "12px 16px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {mod.perms.map((perm, pIdx) => (
          <div key={`${perm.label}-${pIdx}`}>
            {perm.label && (
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: T.textPrimary,
                  background: T.bg,
                  borderRadius: 6,
                  padding: "6px 10px",
                  marginBottom: 8,
                }}
              >
                {perm.label}
              </div>
            )}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              {perm.subperms &&
                perm.subperms.map((sp, spIdx) => (
                  <RoleSubpermRow
                    key={sp.label}
                    sp={sp}
                    accent={accent}
                    onToggle={() => onTogglePerm(mIdx, pIdx, spIdx)}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
    </>
  );
}
