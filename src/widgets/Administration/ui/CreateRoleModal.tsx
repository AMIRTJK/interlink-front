import * as React from "react";
import { Check } from "lucide-react";
import { T, cancelBtnStyle, primaryBtnStyle } from "../theme/tokens";
import type { RoleCard } from "../model";

import { useCreateRoleModalState } from "./createRoleModal/useCreateRoleModalState";
import { CreateRoleMetadataSidebar } from "./createRoleModal/CreateRoleMetadataSidebar";
import { CreateRolePermsPanel } from "./createRoleModal/CreateRolePermsPanel";
import { CreateRoleHeader } from "./createRoleModal/CreateRoleHeader";

export function CreateRoleModal({
  allPermNames,
  roleCards,
  onClose,
  onCreated,
  addToast,
}: {
  allPermNames: string[];
  roleCards: RoleCard[];
  onClose: () => void;
  onCreated: () => void;
  addToast: (msg: string) => void;
}) {
  const {
    roleName,
    setRoleName,
    description,
    setDescription,
    template,
    setTemplate,
    colorId,
    setColorId,
    perms,
    collapsed,
    setCollapsed,
    activeModuleIdx,
    scrollRef,
    sectionRefs,
    CREATE_ROLE_TEMPLATES,
    selectedColor,
    accent,
    totalSelected,
    createRoleM,
    togglePerm,
    setModuleAll,
    scrollToModule,
    handleNavScroll,
    handleSubmit,
  } = useCreateRoleModalState({
    allPermNames,
    roleCards,
    onClose,
    onCreated,
    addToast,
  });

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(15,23,42,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "backdropIn 0.18s ease-out",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ui-glass-overlay"
        style={{
          background: T.surface,
          borderRadius: 10,
          boxShadow: T.shadowXl,
          animation: "modalFadeIn 0.2s ease-out forwards",
          width: "min(1100px, 94vw)",
          height: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          fontFamily: T.font,
        }}
      >
        <CreateRoleHeader onClose={onClose} />

        {/* Body */}
        <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
          <CreateRoleMetadataSidebar
            roleName={roleName}
            onRoleNameChange={setRoleName}
            description={description}
            onDescriptionChange={setDescription}
            template={template}
            onTemplateChange={setTemplate}
            templates={CREATE_ROLE_TEMPLATES}
            colorId={colorId}
            onColorIdChange={setColorId}
            selectedColor={selectedColor}
            accent={accent}
          />

          <CreateRolePermsPanel
            perms={perms}
            activeModuleIdx={activeModuleIdx}
            onScrollToModule={scrollToModule}
            scrollRef={scrollRef}
            onNavScroll={handleNavScroll}
            sectionRefs={sectionRefs}
            collapsed={collapsed}
            onToggleCollapsed={(idx) =>
              setCollapsed((prev) => ({ ...prev, [idx]: !prev[idx] }))
            }
            onSetModuleAll={setModuleAll}
            onTogglePerm={togglePerm}
            accent={accent}
          />
        </div>

        {/* Footer */}
        <div
          style={{
            flexShrink: 0,
            padding: "0 24px",
            height: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            borderTop: `1px solid ${T.border}`,
          }}
        >
          <span
            style={{ fontSize: 13, color: T.textSecondary, fontWeight: 500 }}
          >
            <span>Выбрано </span>
            <strong style={{ color: accent }}>{totalSelected}</strong>
            <span> разрешений</span>
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={onClose} style={cancelBtnStyle}>
              Отмена
            </button>
            <button
              onClick={handleSubmit}
              disabled={createRoleM.isPending || !roleName.trim()}
              style={{
                ...primaryBtnStyle,
                background: accent,
                boxShadow: `0 2px 10px ${accent}40`,
                opacity: createRoleM.isPending || !roleName.trim() ? 0.6 : 1,
              }}
            >
              <Check size={14} />
              <span>Создать роль</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
