import type { IEmployee } from "../../../model";

const NO_POSITION = "—";

export const getFullName = (person: IEmployee) =>
  [person.lastName, person.firstName, person.patronymic].filter(Boolean).join(" ");

export const getPositionText = ({ position }: IEmployee) =>
  position && position !== NO_POSITION ? position : "Должность не указана";
