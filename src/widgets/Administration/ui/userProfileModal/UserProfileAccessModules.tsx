import { T } from "../../theme/tokens";
import { ToggleSwitch } from "../components";
import type { PermModule } from "../../model";
import { Tooltip } from "@shared/ui";

interface IProps {
  currentOverridePerms: PermModule[];
  permStaggerGen: number;
  isSubpermCustomized: (mIdx: number, pIdx: number, spIdx: number) => boolean;
  handleToggleOverride: (mIdx: number, pIdx: number, spIdx: number) => void;
}

export function UserProfileAccessModules({
  currentOverridePerms,
  permStaggerGen,
  isSubpermCustomized,
  handleToggleOverride,
}: IProps) {
  return (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    {currentOverridePerms.map((mod, mIdx) => (
      <div
        key={`${mod.module}-${permStaggerGen}`}
        style={{
          background: T.surface,
          borderRadius: 10,
          padding: "14px 16px",
          border: `1px solid ${T.border}`,
          boxShadow: T.shadow,
          animation: `permRowIn 200ms ease-out ${mIdx * 50}ms both`,
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: T.textPrimary,
            marginBottom: 12,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {mod.module}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {mod.perms.map((perm, pIdx) => (
            <div
              key={`${perm.label}-${permStaggerGen}`}
              style={{
                background: T.bg,
                borderRadius: 8,
                padding: "11px 13px",
                border: `1px solid ${T.border}`,
              }}
            >
              {perm.label && (
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: T.textPrimary,
                    marginBottom: 10,
                  }}
                >
                  {perm.label}
                </div>
              )}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(170px, 1fr))",
                  gap: 8,
                }}
              >
                {perm.subperms &&
                  perm.subperms.map((sp, spIdx) => {
                    const customized = isSubpermCustomized(
                      mIdx,
                      pIdx,
                      spIdx,
                    );
                    return (
                      <div
                        key={`${sp.label}-${permStaggerGen}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                          padding: "4px 8px",
                          borderRadius: 6,
                          background: customized
                            ? T.warningSoft
                            : "transparent",
                          border: customized
                            ? `1px solid ${T.warningBorder}`
                            : "1px solid transparent",
                          transition: "all 0.15s",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                          }}
                        >
                          {customized && (
                            <Tooltip title="Изменено от стандарта">
                              <span
                                style={{
                                  width: 5,
                                  height: 5,
                                  borderRadius: "50%",
                                  background: T.warning,
                                  display: "inline-block",
                                  flexShrink: 0,
                                }}
                              />
                            </Tooltip>
                          )}
                          <span
                            style={{
                              fontSize: 12,
                              color: sp.value
                                ? T.textPrimary
                                : T.textFaint,
                              fontWeight: sp.value ? 500 : 400,
                            }}
                          >
                            {sp.label}
                          </span>
                        </div>
                        <ToggleSwitch
                          checked={sp.value}
                          onChange={() =>
                            handleToggleOverride(mIdx, pIdx, spIdx)
                          }
                        />
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
  );
}
