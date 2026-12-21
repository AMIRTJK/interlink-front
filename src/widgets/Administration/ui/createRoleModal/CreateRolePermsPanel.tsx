import * as React from "react";
import { T } from "../../theme/tokens";
import type { PermModule } from "../../model";
import { moduleSlug } from "./createRoleModalModel";
import { RolePermsModuleNav } from "./perms/RolePermsModuleNav";
import { RoleModuleCardBody } from "./perms/RoleModuleCardBody";

interface IProps {
  perms: PermModule[];
  activeModuleIdx: number;
  onScrollToModule: (idx: number) => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onNavScroll: () => void;
  sectionRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  collapsed: Record<number, boolean>;
  onToggleCollapsed: (idx: number) => void;
  onSetModuleAll: (idx: number, val: boolean) => void;
  onTogglePerm: (mIdx: number, pIdx: number, spIdx: number) => void;
  accent: string;
}

export function CreateRolePermsPanel({
  perms,
  activeModuleIdx,
  onScrollToModule,
  scrollRef,
  onNavScroll,
  sectionRefs,
  collapsed,
  onToggleCollapsed,
  onSetModuleAll,
  onTogglePerm,
  accent,
}: IProps) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        minWidth: 0,
        background: T.surface,
      }}
    >
      {/* Module nav */}
      <RolePermsModuleNav
        perms={perms}
        activeModuleIdx={activeModuleIdx}
        onScrollToModule={onScrollToModule}
        accent={accent}
      />

      {/* Module cards */}
      <div
        ref={scrollRef}
        onScroll={onNavScroll}
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "18px 20px",
          minWidth: 0,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {perms.length === 0 ? (
            <div
              style={{
                background: T.bg,
                borderRadius: 10,
                padding: "26px 16px",
                border: `1px dashed ${T.border}`,
                textAlign: "center",
                fontSize: 13,
                color: T.textSecondary,
              }}
            >
              Модули недоступны
            </div>
          ) : (
            perms.map((mod, mIdx) => {
              const isCollapsed = !!collapsed[mIdx];
              return (
                <div
                  key={moduleSlug(mod.module, mIdx)}
                  ref={(el) => {
                    sectionRefs.current[mIdx] = el;
                  }}
                  style={{
                    background: T.surface,
                    borderRadius: 10,
                    border: `1px solid ${T.border}`,
                    boxShadow: T.shadow,
                    overflow: "hidden",
                    scrollMarginTop: 8,
                  }}
                >
                  <RoleModuleCardBody
                    mod={mod}
                    mIdx={mIdx}
                    isCollapsed={isCollapsed}
                    accent={accent}
                    onToggleCollapsed={onToggleCollapsed}
                    onSetModuleAll={onSetModuleAll}
                    onTogglePerm={onTogglePerm}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
