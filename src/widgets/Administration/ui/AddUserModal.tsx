import * as React from "react";
import { T } from "../theme/tokens";
import type { ExtUser } from "../model";
import { useAddUserModalState } from "./addUserModal/useAddUserModalState";
import { AddUserEmployeeSelection } from "./addUserModal/AddUserEmployeeSelection";
import { AddUserFormFields } from "./addUserModal/AddUserFormFields";
import { AddUserModalHeader } from "./addUserModal/AddUserModalHeader";
import { AddUserModalFooter } from "./addUserModal/AddUserModalFooter";

export function AddUserModal({
  onClose,
  allRoleNames,
  existingUsers,
  addToast,
}: {
  onClose: () => void;
  allRoleNames: string[];
  existingUsers: ExtUser[];
  addToast: (msg: string) => void;
}) {
  const {
    employeeTab,
    selectedEmployee,
    formData,
    isAutofilled,
    showFields,
    setShowFields,
    existingSearch,
    setExistingSearch,
    existingDropdownOpen,
    setExistingDropdownOpen,
    existingDropRef,
    newFio,
    setNewFio,
    newSearchResult,
    newSearching,
    departments,
    searchResults,
    createUserM,
    setUserRolesM,
    selectExistingEmployee,
    handleNewSearch,
    setField,
    canSubmit,
    handleSubmit,
    switchTab,
    supervisorOptions,
  } = useAddUserModalState({
    onClose,
    allRoleNames,
    existingUsers,
    addToast,
  });

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1500,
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
          width: 700,
          height: showFields ? "auto" : 480,
          minHeight: showFields ? 550 : "auto",
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          fontFamily: T.font,
          margin: "0 16px",
        }}
      >
        <AddUserModalHeader onClose={onClose} />

        {/* Body */}
        <div
          style={{
            flex: 1,
            overflowY: showFields ? "auto" : "hidden",
            padding: "22px 24px",
          }}
        >
          <AddUserEmployeeSelection
            employeeTab={employeeTab}
            onSwitchTab={switchTab}
            existingDropRef={existingDropRef}
            existingDropdownOpen={existingDropdownOpen}
            onOpenExistingDropdown={() => setExistingDropdownOpen(true)}
            existingSearch={existingSearch}
            onExistingSearchChange={(val) => {
              setExistingSearch(val);
              setExistingDropdownOpen(true);
            }}
            onClearExistingSearch={() => {
              setExistingSearch("");
              setExistingDropdownOpen(false);
              setShowFields(false);
            }}
            searchResults={searchResults}
            selectedEmployee={selectedEmployee}
            onSelectExistingEmployee={selectExistingEmployee}
            newFio={newFio}
            onNewFioChange={setNewFio}
            onNewSearch={handleNewSearch}
            newSearching={newSearching}
            newSearchResult={newSearchResult}
          />

          {showFields && (
            <AddUserFormFields
              formData={formData}
              setField={setField}
              isAutofilled={isAutofilled}
              departments={departments}
              allRoleNames={allRoleNames}
              supervisorOptions={supervisorOptions}
            />
          )}
        </div>

        <AddUserModalFooter
          onClose={onClose}
          hasSelectedEmployee={!!selectedEmployee}
          fio={formData.fio}
          canSubmit={canSubmit}
          isSubmitting={createUserM.isPending || setUserRolesM.isPending}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
