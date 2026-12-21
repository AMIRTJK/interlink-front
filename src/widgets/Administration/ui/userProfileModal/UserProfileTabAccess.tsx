import * as React from "react";
import { UserProfileAccessToolbar } from "./UserProfileAccessToolbar";
import { UserProfileAccessModules } from "./UserProfileAccessModules";
import type { PermModule } from "../../model";

interface IUserProfileTabAccessProps {
  localRoles: string[];
  selectedPermRole: string;
  setSelectedPermRole: (role: string) => void;
  setPermStaggerGen: React.Dispatch<React.SetStateAction<number>>;
  resetConfirmRole: string | null;
  setResetConfirmRole: (role: string | null) => void;
  isDirty: boolean;
  handleOverrideReset: (roleName: string) => void;
  currentOverridePerms: PermModule[];
  permStaggerGen: number;
  isSubpermCustomized: (mIdx: number, pIdx: number, spIdx: number) => boolean;
  handleToggleOverride: (mIdx: number, pIdx: number, spIdx: number) => void;
}

export function UserProfileTabAccess({
  localRoles,
  selectedPermRole,
  setSelectedPermRole,
  setPermStaggerGen,
  resetConfirmRole,
  setResetConfirmRole,
  isDirty,
  handleOverrideReset,
  currentOverridePerms,
  permStaggerGen,
  isSubpermCustomized,
  handleToggleOverride,
}: IUserProfileTabAccessProps) {
  return (
    <div
      style={{
        padding: "20px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <UserProfileAccessToolbar
        localRoles={localRoles}
        selectedPermRole={selectedPermRole}
        setSelectedPermRole={setSelectedPermRole}
        setPermStaggerGen={setPermStaggerGen}
        resetConfirmRole={resetConfirmRole}
        setResetConfirmRole={setResetConfirmRole}
        isDirty={isDirty}
        handleOverrideReset={handleOverrideReset}
      />
      <UserProfileAccessModules
        currentOverridePerms={currentOverridePerms}
        permStaggerGen={permStaggerGen}
        isSubpermCustomized={isSubpermCustomized}
        handleToggleOverride={handleToggleOverride}
      />
    </div>
  );
}
