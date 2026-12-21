import { T } from "../../../theme/tokens";
import type { PermModule } from "../../../model";
import { moduleSlug, countModuleToggles } from "../createRoleModalModel";

interface IProps {
  perms: PermModule[];
  activeModuleIdx: number;
  onScrollToModule: (idx: number) => void;
  accent: string;
}

export function RolePermsModuleNav({
  perms,
  activeModuleIdx,
  onScrollToModule,
  accent,
}: IProps) {
  return (
  <div
    style={{
      width: 180,
      minWidth: 180,
      borderRight: `1px solid ${T.border}`,
      padding: "18px 10px",
      overflowY: "auto",
    }}
  >
    <div
      style={{
        fontSize: 10,
        fontWeight: 700,
        color: T.textSecondary,
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        padding: "0 8px",
        marginBottom: 8,
      }}
    >
      Модули
    </div>
    {perms.length === 0 ? (
      <div
        style={{
          fontSize: 12,
          color: T.textSecondary,
          padding: "6px 8px",
        }}
      >
        Нет модулей
      </div>
    ) : (
      perms.map((mod, mIdx) => {
        const isActive = activeModuleIdx === mIdx;
        const { active, total } = countModuleToggles(mod);
        return (
          <button
            key={moduleSlug(mod.module, mIdx)}
            onClick={() => onScrollToModule(mIdx)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "7px 9px",
              marginBottom: 2,
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
              background: isActive ? `${accent}12` : "transparent",
              color: isActive ? accent : T.textSecondary,
              fontSize: 12,
              fontWeight: isActive ? 600 : 400,
              fontFamily: T.font,
              transition: "background 0.15s, color 0.15s",
            }}
            onMouseEnter={(e) => {
              if (!isActive)
                (e.currentTarget as HTMLButtonElement).style.background =
                  T.hoverBg;
            }}
            onMouseLeave={(e) => {
              if (!isActive)
                (e.currentTarget as HTMLButtonElement).style.background =
                  "transparent";
            }}
          >
            <span
              style={{
                display: "block",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {mod.module}
            </span>
            <span
              style={{
                fontSize: 10,
                color: active > 0 ? accent : T.textFaint,
                fontWeight: 600,
              }}
            >
              {active}/{total}
            </span>
          </button>
        );
      })
    )}
  </div>
  );
}
