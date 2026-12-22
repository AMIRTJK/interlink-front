import { useMemo, useState } from 'react';
import type { IEmployee, IStaffingDepartment, ISubOrganization } from '../../../model';

export function useOrgTreeChartState(organizations: ISubOrganization[], employees: IEmployee[]) {
  const [expandedOrgs, setExpandedOrgs] = useState<Set<number>>(
    new Set(organizations.map((o) => o.id))
  );
  const [expandedDepts, setExpandedDepts] = useState<Set<number>>(new Set());
  const [selectedNode, setSelectedNode] = useState<{
    type: 'org' | 'dept';
    id: number;
  } | null>(null);

  const toggleOrg = (id: number) =>
    setExpandedOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleDept = (id: number) =>
    setExpandedDepts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const employeesById = useMemo(
    () => new Map(employees.map((e) => [e.id, e])),
    [employees]
  );

  const getEmployeeAvatar = (id?: number | null) => {
    const emp = id ? employeesById.get(id) : undefined;
    if (!emp) return null;
    return {
      photo: emp.avatarPhoto,
      initials: emp.avatarInitials,
      color: emp.avatarColor,
      name: `${emp.lastName} ${emp.firstName}`,
    };
  };

  const getOrgAvatar = (org: ISubOrganization) => getEmployeeAvatar(org.curatorId);
  const getDeptAvatar = (dept: IStaffingDepartment) => getEmployeeAvatar(dept.managerId);

  return {
    expandedOrgs,
    expandedDepts,
    selectedNode,
    setSelectedNode,
    toggleOrg,
    toggleDept,
    getOrgAvatar,
    getDeptAvatar,
  };
}
