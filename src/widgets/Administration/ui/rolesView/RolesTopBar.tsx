import * as React from "react";
import { Plus, LayoutGrid, List, ShieldPlus } from "lucide-react";
import { T } from "../../theme/tokens";
import type { RolesViewMode } from "./rolesViewModel";
import { Tooltip } from "@shared/ui";

interface IProps {
  viewMode: RolesViewMode;
  onSwitchView: (mode: RolesViewMode) => void;
  onCreateUiPerm: () => void;
  onCreateRole: () => void;
}

export function RolesTopBar({
  viewMode,
  onSwitchView,
  onCreateUiPerm,
  onCreateRole,
}: IProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        marginBottom: 20,
        gap: 16,
      }}
    >
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: 20,
            fontWeight: 700,
            color: T.textPrimary,
            letterSpacing: "-0.02em",
          }}
        >
          Роли и доступы
        </h1>
        <p
          style={{
            margin: "3px 0 0",
            fontSize: 13,
            color: T.textSecondary,
          }}
        >
          Управление ролями пользователей СЭД
        </p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Tooltip title="Блочный вид">
            <button
              onClick={() => onSwitchView("block")}
              aria-label="Блочный вид"
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: viewMode === "block" ? "none" : `1px solid ${T.border}`,
                background: viewMode === "block" ? T.accent : T.surface,
                color: viewMode === "block" ? "#FFFFFF" : T.textFaint,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
                flexShrink: 0,
                padding: 0,
              }}
            >
              <LayoutGrid size={15} />
            </button>
          </Tooltip>
          <Tooltip title="Реестровый вид">
            <button
              onClick={() => onSwitchView("registry")}
              aria-label="Реестровый вид"
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: viewMode === "registry" ? "none" : `1px solid ${T.border}`,
                background: viewMode === "registry" ? T.accent : T.surface,
                color: viewMode === "registry" ? "#FFFFFF" : T.textFaint,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
                flexShrink: 0,
                padding: 0,
              }}
            >
              <List size={15} />
            </button>
          </Tooltip>
        </div>
        <button
          onClick={onCreateUiPerm}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0 16px",
            height: 36,
            borderRadius: 8,
            border: `1px solid ${T.border}`,
            background: T.surface,
            color: T.textSecondary,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: T.font,
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              T.hoverBg;
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              T.surface;
          }}
        >
          <ShieldPlus size={14} />
          <span>Создать UI-право</span>
        </button>
        <button
          onClick={onCreateRole}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0 16px",
            height: 36,
            borderRadius: 8,
            border: "none",
            background: T.accent,
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: T.font,
            boxShadow: `0 2px 8px rgb(var(--th-accent-rgb)/0.21)`,
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              T.accentHover;
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              T.accent;
          }}
        >
          <Plus size={14} />
          <span>Создать роль</span>
        </button>
      </div>
    </div>
  );
}
