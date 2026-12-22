import * as React from "react";
import { Search, X, Check } from "lucide-react";
import { T, getRoleColor } from "../../theme/tokens";
import type { ExtUser } from "../../model";
import type { SelectedEmployee } from "./addUserModalModel";

interface IProps {
  existingDropRef: React.RefObject<HTMLDivElement | null>;
  existingDropdownOpen: boolean;
  onOpenExistingDropdown: () => void;
  existingSearch: string;
  onExistingSearchChange: (val: string) => void;
  onClearExistingSearch: () => void;
  searchResults: ExtUser[];
  selectedEmployee: SelectedEmployee | null;
  onSelectExistingEmployee: (u: ExtUser) => void;
}

export function AddUserExistingEmployeePicker({
  existingDropRef,
  existingDropdownOpen,
  onOpenExistingDropdown,
  existingSearch,
  onExistingSearchChange,
  onClearExistingSearch,
  searchResults,
  selectedEmployee,
  onSelectExistingEmployee,
}: IProps) {
  return (
    <div ref={existingDropRef} style={{ position: "relative" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          border: `1.5px solid ${
            existingDropdownOpen ? T.accent : T.border
          }`,
          borderRadius: 8,
          padding: "8px 12px",
          background: T.surface,
          transition: "border-color 0.15s",
          cursor: "text",
        }}
        onClick={onOpenExistingDropdown}
      >
        <Search
          size={14}
          color={T.textSecondary}
          style={{ flexShrink: 0 }}
        />
        <input
          type="text"
          placeholder="Введите ФИО для поиска сотрудника..."
          value={existingSearch}
          onChange={(e) => onExistingSearchChange(e.target.value)}
          onFocus={onOpenExistingDropdown}
          style={{
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 13,
            color: T.textPrimary,
            fontFamily: T.font,
            width: "100%",
          }}
        />
        {existingSearch && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClearExistingSearch();
            }}
            aria-label="Очистить поиск"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: T.textSecondary,
              display: "flex",
              padding: 2,
              flexShrink: 0,
            }}
          >
            <X size={12} />
          </button>
        )}
      </div>
      {existingDropdownOpen && (
        <div
          style={{
            marginTop: 8,
            background: T.surface,
            borderRadius: 10,
            border: `1px solid ${T.border}`,
            boxShadow: T.shadow,
            maxHeight: 180,
            overflowY: "auto",
          }}
        >
          {searchResults.length === 0 ? (
            <div
              style={{
                padding: "14px 16px",
                fontSize: 13,
                color: T.textSecondary,
                textAlign: "center",
              }}
            >
              Сотрудник не найден
            </div>
          ) : (
            searchResults.map((u) => {
              const cfg = getRoleColor(u.roles[0] ?? "");
              const isSelected =
                selectedEmployee?.source === "existing" &&
                selectedEmployee.user.id === u.id;
              return (
                <button
                  key={u.id}
                  onClick={() => onSelectExistingEmployee(u)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    width: "100%",
                    padding: "11px 14px",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    background: isSelected ? T.accentSoft : "transparent",
                    fontFamily: T.font,
                    borderBottom: `1px solid ${T.border}`,
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected)
                      (
                        e.currentTarget as HTMLButtonElement
                      ).style.background = T.hoverBg;
                  }}
                  onMouseLeave={(e) => {
                    (
                      e.currentTarget as HTMLButtonElement
                    ).style.background = isSelected
                      ? T.accentSoft
                      : "transparent";
                  }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      background: cfg.bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 700,
                      color: cfg.text,
                      flexShrink: 0,
                      border: `1.5px solid ${cfg.text}20`,
                    }}
                  >
                    {u.avatarInitials}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: T.textPrimary,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {u.fio}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: T.textSecondary,
                        marginTop: 1,
                      }}
                    >
                      <span>{u.position}</span>
                      <span style={{ margin: "0 5px", color: T.border }}>
                        ·
                      </span>
                      <span>{u.department}</span>
                    </div>
                  </div>
                  {isSelected && (
                    <Check
                      size={14}
                      color={T.accent}
                      style={{ flexShrink: 0 }}
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
