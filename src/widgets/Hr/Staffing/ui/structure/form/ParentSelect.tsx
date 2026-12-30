import type { ComponentProps } from "react";
import { FormSelect } from "../../../../Form";
import type { IUnit } from "../model";

interface IProps {
  value: string | null;
  options: IUnit[];
  emptyLabel: string;
  status?: ComponentProps<typeof FormSelect>["status"];
  isDisabled?: boolean;
  onChange: (id: string | null) => void;
}

const NO_PARENT = "";
const MAX_INDENT_DEPTH = 8;
const DEPTH_INDENT = 14;

export const ParentSelect = ({
  value,
  options,
  emptyLabel,
  status,
  isDisabled,
  onChange,
}: IProps) => (
  <FormSelect
    showSearch
    className="h-9! w-full"
    aria-label="Подчиняется"
    status={status}
    optionFilterProp="search"
    disabled={isDisabled}
    value={value ?? NO_PARENT}
    onChange={(id: string) => onChange(id || null)}
    options={[
      { value: NO_PARENT, search: "", label: emptyLabel },
      ...options.map((unit) => ({
        value: unit.id,
        search: unit.name,
        label: (
          <span style={{ paddingLeft: Math.min(unit.depth, MAX_INDENT_DEPTH) * DEPTH_INDENT }}>
            {unit.name}
          </span>
        ),
      })),
    ]}
  />
);
