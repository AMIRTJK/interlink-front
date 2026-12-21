import * as React from "react";
import { T, getRoleColor } from "../../theme/tokens";

interface IProps {
  localRoles: string[];
  selectedPermRole: string;
  setSelectedPermRole: (role: string) => void;
  setPermStaggerGen: React.Dispatch<React.SetStateAction<number>>;
  resetConfirmRole: string | null;
  setResetConfirmRole: (role: string | null) => void;
  isDirty: boolean;
  handleOverrideReset: (roleName: string) => void;
}

export function UserProfileAccessToolbar({
  localRoles,
  selectedPermRole,
  setSelectedPermRole,
  setPermStaggerGen,
  resetConfirmRole,
  setResetConfirmRole,
  isDirty,
  handleOverrideReset,
}: IProps) {
  return (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    }}
  >
    <div style={{ display: "flex", gap: 6 }}>
      {localRoles.map((role) => {
        const cfg = getRoleColor(role);
        const isActive = selectedPermRole === role;
        return (
          <button
            key={role}
            onClick={() => {
              setSelectedPermRole(role);
              setPermStaggerGen((g) => g + 1);
              setResetConfirmRole(null);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 14px",
              borderRadius: 20,
              border: isActive
                ? `1.5px solid ${cfg.text}`
                : `1px solid ${cfg.text}30`,
              background: isActive ? cfg.bg : "transparent",
              color: cfg.text,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: T.font,
              transition: "all 0.15s",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: cfg.text,
                display: "inline-block",
              }}
            />
            <span>{role}</span>
          </button>
        );
      })}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {isDirty && (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            background: T.warningSoft,
            color: T.warningText,
            borderRadius: 6,
            padding: "3px 9px",
            fontSize: 11,
            fontWeight: 600,
            border: `1px solid ${T.warningBorder}`,
          }}
        >
          <span
            style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: T.warning,
              display: "inline-block",
            }}
          />
          <span>Есть изменения</span>
        </span>
      )}
      {resetConfirmRole === selectedPermRole ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: T.dangerSoft,
            border: `1px solid ${T.dangerBorder}`,
            borderRadius: 8,
            padding: "5px 10px",
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 12,
              color: T.dangerText,
              fontWeight: 500,
            }}
          >
            Сбросить?
          </span>
          <button
            onClick={() => {
              handleOverrideReset(selectedPermRole);
              setResetConfirmRole(null);
              setPermStaggerGen((g) => g + 1);
            }}
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: T.danger,
              background: "none",
              border: `1px solid ${T.danger}`,
              borderRadius: 6,
              padding: "2px 8px",
              cursor: "pointer",
              fontFamily: T.font,
            }}
          >
            Да
          </button>
          <button
            onClick={() => setResetConfirmRole(null)}
            style={{
              fontSize: 12,
              color: T.textSecondary,
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: T.font,
            }}
          >
            Нет
          </button>
        </div>
      ) : (
        <button
          onClick={() => setResetConfirmRole(selectedPermRole)}
          style={{
            fontSize: 12,
            color: T.textSecondary,
            background: "none",
            border: "none",
            cursor: "pointer",
            fontWeight: 500,
            fontFamily: T.font,
            textDecoration: "underline",
            textDecorationStyle: "dashed",
            textUnderlineOffset: 2,
          }}
        >
          Сбросить до стандарта
        </button>
      )}
    </div>
  </div>
  );
}
