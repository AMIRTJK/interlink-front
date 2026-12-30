import type { IStaffingDepartment, ISubOrganization } from "../../model";

export type TUnitKind =
  | "organization"
  | "leader"
  | "deputy"
  | "main_directorate"
  | "directorate"
  | "department"
  | "sector"
  | "subsidiary";

/** API различает только организации и отделы, остальные типы пока есть лишь в окне и фильтре. */
export const UNIT_KIND_LABELS: Record<TUnitKind, string> = {
  organization: "Организация",
  leader: "Руководитель",
  deputy: "Заместитель",
  main_directorate: "Главное управление",
  directorate: "Управление",
  department: "Отдел",
  sector: "Сектор",
  subsidiary: "Подведомственная организация",
};

export const UNIT_KINDS = Object.keys(UNIT_KIND_LABELS) as TUnitKind[];

export interface IUnitPerson {
  id: number;
  name: string;
  photo: string;
  position: string;
}

export interface IUnit {
  id: string;
  kind: TUnitKind;
  name: string;
  parentId: string | null;
  parentName: string;
  headId: number | null;
  headName: string;
  headPhoto: string;
  /** Занято, ставок и подчинённых — по всей ветке. */
  staff: number;
  planned: number;
  descendants: number;
  people: IUnitPerson[];
  depth: number;
  children: IUnit[];
  /** Нет у отдела, который ещё не связан с организацией должностями. */
  org?: ISubOrganization;
  /** Нет у самой организации. */
  dept?: IStaffingDepartment;
}

export interface IUnitMatch {
  matches: ReadonlySet<string>;
  /** Совпадения и всё, что над ними. */
  visible: ReadonlySet<string>;
}

export interface IUnitViewProps {
  rows: IUnit[];
  /** Если задано, остальные элементы приглушаются. */
  matches: ReadonlySet<string> | null;
  selectedId: string;
  onSelect: (id: string) => void;
  onAddChild: (unit: IUnit) => void;
}

export interface IStaffToggleProps {
  expandedStaff: ReadonlySet<string>;
  onToggleStaff: (id: string) => void;
}
