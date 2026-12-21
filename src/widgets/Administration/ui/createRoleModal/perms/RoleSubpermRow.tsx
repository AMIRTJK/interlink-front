import { T } from "../../../theme/tokens";
import { ToggleSwitch } from "../../components";
import type { PermissionRow } from "../../../model";
import { isEcpLabel } from "../createRoleModalModel";

interface IProps {
  sp: PermissionRow;
  accent: string;
  onToggle: () => void;
}

export function RoleSubpermRow({ sp, accent, onToggle }: IProps) {
  const ecp = isEcpLabel(sp.label);
  return (
  <label
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      padding: "7px 10px",
      borderRadius: 6,
      cursor: "pointer",
      background: sp.value
        ? `${accent}08`
        : "transparent",
      transition: "background 0.15s",
    }}
    onMouseEnter={(e) => {
      if (!sp.value)
        (
          e.currentTarget as HTMLLabelElement
        ).style.background = T.hoverBg;
    }}
    onMouseLeave={(e) => {
      if (!sp.value)
        (
          e.currentTarget as HTMLLabelElement
        ).style.background = "transparent";
    }}
  >
    <span
      style={{
        display: "flex",
        alignItems: "center",
        gap: 7,
        minWidth: 0,
      }}
    >
      {ecp && (
        <span
          style={{
            fontSize: 9,
            fontWeight: 700,
            color: "#8B5CF6",
            background: T.purpleSoft,
            border: `1px solid ${T.purpleBorder}`,
            borderRadius: 4,
            padding: "1px 5px",
            letterSpacing: "0.03em",
            flexShrink: 0,
          }}
        >
          ЭЦП
        </span>
      )}
      <span
        style={{
          fontSize: 13,
          color: sp.value
            ? T.textPrimary
            : T.textSecondary,
          fontWeight: sp.value ? 500 : 400,
        }}
      >
        {sp.label}
      </span>
    </span>
    <ToggleSwitch
      checked={sp.value}
      onChange={onToggle}
    />
  </label>
  );
}
