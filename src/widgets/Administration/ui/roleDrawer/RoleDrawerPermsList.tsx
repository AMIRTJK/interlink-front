import * as React from "react";
import { T } from "../../theme/tokens";
import { RoleDrawerPermModules } from "./RoleDrawerPermModules";
import { RoleDrawerMembers } from "./RoleDrawerMembers";
import type { PermModule } from "../../model";

interface IProps {
  perms: PermModule[];
  staggerGen: number;
  togglePerm: (mIdx: number, pIdx: number, spIdx: number) => void;
  toggleChildPerm: (
    mIdx: number,
    pIdx: number,
    cIdx: number,
    spIdx: number,
  ) => void;
  roleName: string;
  userCount: number;
  memberInitials: string[];
}

export function RoleDrawerPermsList({
  perms,
  staggerGen,
  togglePerm,
  toggleChildPerm,
  roleName,
  userCount,
  memberInitials,
}: IProps) {
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: T.textSecondary,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom: 12,
        }}
      >
        Права доступа
      </div>
      <RoleDrawerPermModules
        perms={perms}
        staggerGen={staggerGen}
        togglePerm={togglePerm}
        toggleChildPerm={toggleChildPerm}
      />

      <RoleDrawerMembers
        roleName={roleName}
        userCount={userCount}
        memberInitials={memberInitials}
      />
    </div>
  );
}
