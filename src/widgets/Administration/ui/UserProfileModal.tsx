import { Loader } from "@shared/ui/Loader";
import { T } from "../theme/tokens";
import type { ExtUser, RoleCard } from "../model";
import {
  NO_HISTORY,
  NO_SESSIONS,
  PROFILE_STATS_NO_DATA,
} from "./userProfileModal/userProfileModalModel";

import { useUserProfileModalState } from "./userProfileModal/useUserProfileModalState";
import { UserProfileHeader } from "./userProfileModal/UserProfileHeader";
import { UserProfileTabProfile } from "./userProfileModal/UserProfileTabProfile";
import { UserProfileTabAccess } from "./userProfileModal/UserProfileTabAccess";
import { UserProfileTabSessions } from "./userProfileModal/UserProfileTabSessions";
import { UserProfileTabHistory } from "./userProfileModal/UserProfileTabHistory";
import { UserProfileFooter } from "./userProfileModal/UserProfileFooter";

export function UserProfileModal({
  user,
  onClose,
  allRoleNames,
  roleCards,
  addToast,
  onRolesSaved,
}: {
  user: ExtUser;
  onClose: () => void;
  allRoleNames: string[];
  roleCards: RoleCard[];
  addToast: (msg: string) => void;
  onRolesSaved?: () => void;
}) {
  const {
    activeTab,
    setActiveTab,
    localRoles,
    setLocalRoles,
    selectedPermRole,
    setSelectedPermRole,
    permStaggerGen,
    setPermStaggerGen,
    resetConfirmRole,
    setResetConfirmRole,
    actionDropdownOpen,
    setActionDropdownOpen,
    localStatus,
    permsInitialized,
    isUserPermsLoading,
    actionDropdownRef,
    statusCfg,
    roleCfg,
    currentOverridePerms,
    isDirty,
    isSubpermCustomized,
    handleToggleOverride,
    handleOverrideReset,
    handleSaveOverrides,
    handleSaveRoles,
    handleStatusSelect,
    accessItems,
    setUserRolesM,
    updateDirectM,
    updateDeniedM,
  } = useUserProfileModalState({
    user,
    roleCards,
    addToast,
    onRolesSaved,
  });

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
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
          width: "90vw",
          height: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          fontFamily: T.font,
        }}
      >
        <UserProfileHeader
          user={user}
          onClose={onClose}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          statusCfg={statusCfg}
          roleCfg={roleCfg}
        />

        <div style={{ flex: 1, overflowY: "auto", background: T.bg }}>
          {isUserPermsLoading ? (
            <Loader minHeight="100%" />
          ) : (
            <>
              {activeTab === "profile" && (
                <UserProfileTabProfile
                  stats={PROFILE_STATS_NO_DATA}
                  localRoles={localRoles}
                  setLocalRoles={setLocalRoles}
                  selectedPermRole={selectedPermRole}
                  setSelectedPermRole={setSelectedPermRole}
                  setPermStaggerGen={setPermStaggerGen}
                  setActiveTab={setActiveTab}
                  allRoleNames={allRoleNames}
                  accessItems={accessItems}
                />
              )}

              {activeTab === "access" && (
                <UserProfileTabAccess
                  localRoles={localRoles}
                  selectedPermRole={selectedPermRole}
                  setSelectedPermRole={setSelectedPermRole}
                  setPermStaggerGen={setPermStaggerGen}
                  resetConfirmRole={resetConfirmRole}
                  setResetConfirmRole={setResetConfirmRole}
                  isDirty={isDirty}
                  handleOverrideReset={handleOverrideReset}
                  currentOverridePerms={currentOverridePerms}
                  permStaggerGen={permStaggerGen}
                  isSubpermCustomized={isSubpermCustomized}
                  handleToggleOverride={handleToggleOverride}
                />
              )}

              {activeTab === "sessions" && (
                <UserProfileTabSessions
                  lastActivity={user.lastActivity}
                  sessions={NO_SESSIONS}
                />
              )}

              {activeTab === "history" && (
                <UserProfileTabHistory historyItems={NO_HISTORY} />
              )}
            </>
          )}
        </div>

        <UserProfileFooter
          activeTab={activeTab}
          handleSaveRoles={handleSaveRoles}
          setUserRolesPending={setUserRolesM.isPending}
          handleSaveOverrides={handleSaveOverrides}
          permsInitialized={permsInitialized}
          isUserPermsLoading={Boolean(isUserPermsLoading)}
          updateDirectPending={updateDirectM.isPending}
          updateDeniedPending={updateDeniedM.isPending}
          actionDropdownRef={actionDropdownRef}
          actionDropdownOpen={actionDropdownOpen}
          setActionDropdownOpen={setActionDropdownOpen}
          effectiveStatus={localStatus}
          handleStatusSelect={handleStatusSelect}
        />
      </div>
    </div>
  );
}
