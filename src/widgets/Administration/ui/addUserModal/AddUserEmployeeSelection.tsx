import * as React from "react";
import { T, labelStyle } from "../../theme/tokens";
import type { ExtUser } from "../../model";
import type { AddUserEmployeeTab, SelectedEmployee } from "./addUserModalModel";
import { AddUserExistingEmployeePicker } from "./AddUserExistingEmployeePicker";
import { AddUserNewEmployeeSearch } from "./AddUserNewEmployeeSearch";

interface IProps {
  employeeTab: AddUserEmployeeTab;
  onSwitchTab: (tab: AddUserEmployeeTab) => void;
  existingDropRef: React.RefObject<HTMLDivElement | null>;
  existingDropdownOpen: boolean;
  onOpenExistingDropdown: () => void;
  existingSearch: string;
  onExistingSearchChange: (val: string) => void;
  onClearExistingSearch: () => void;
  searchResults: ExtUser[];
  selectedEmployee: SelectedEmployee | null;
  onSelectExistingEmployee: (u: ExtUser) => void;
  newFio: string;
  onNewFioChange: (val: string) => void;
  onNewSearch: () => void;
  newSearching: boolean;
  newSearchResult: "idle" | "found" | "notfound";
}

export function AddUserEmployeeSelection({
  employeeTab,
  onSwitchTab,
  existingDropRef,
  existingDropdownOpen,
  onOpenExistingDropdown,
  existingSearch,
  onExistingSearchChange,
  onClearExistingSearch,
  searchResults,
  selectedEmployee,
  onSelectExistingEmployee,
  newFio,
  onNewFioChange,
  onNewSearch,
  newSearching,
  newSearchResult,
}: IProps) {
  return (
    <div style={{ marginBottom: 24 }}>
      <label
        style={{
          ...labelStyle,
          fontSize: 13,
          fontWeight: 700,
          color: T.textPrimary,
          marginBottom: 12,
        }}
      >
        Выбор сотрудника
      </label>
      <div
        style={{
          display: "flex",
          gap: 0,
          borderBottom: `2px solid ${T.border}`,
          marginBottom: 16,
        }}
      >
        {(
          [
            ["existing", "Существующие сотрудники"],
            ["new", "Новые сотрудники"],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => onSwitchTab(tab)}
            style={{
              padding: "7px 16px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: employeeTab === tab ? 600 : 400,
              color: employeeTab === tab ? T.accent : T.textSecondary,
              fontFamily: T.font,
              borderBottom:
                employeeTab === tab
                  ? `2px solid ${T.accent}`
                  : "2px solid transparent",
              marginBottom: -2,
              transition: "color 0.15s",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {employeeTab === "existing" && (
        <AddUserExistingEmployeePicker
          existingDropRef={existingDropRef}
          existingDropdownOpen={existingDropdownOpen}
          onOpenExistingDropdown={onOpenExistingDropdown}
          existingSearch={existingSearch}
          onExistingSearchChange={onExistingSearchChange}
          onClearExistingSearch={onClearExistingSearch}
          searchResults={searchResults}
          selectedEmployee={selectedEmployee}
          onSelectExistingEmployee={onSelectExistingEmployee}
        />
      )}

      {employeeTab === "new" && (
        <AddUserNewEmployeeSearch
          newFio={newFio}
          onNewFioChange={onNewFioChange}
          onNewSearch={onNewSearch}
          newSearching={newSearching}
          newSearchResult={newSearchResult}
        />
      )}
    </div>
  );
}
