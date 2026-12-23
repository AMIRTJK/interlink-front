import { cn } from "@shared/lib";
import { NOT_SET } from "../../tabs/profileInfo/profileInfoLib";
import type { IProfileField } from "../common/profileFields";

interface IProps {
  fields: IProfileField[];
}

export const ProfileFieldListBorderless = ({ fields }: IProps) => (
  <dl className="space-y-5">
    {fields.map(({ key, label, value, Icon }) => (
      <div key={key} className="relative pl-7">
        <dt className="text-[11px] font-medium uppercase leading-4 tracking-wide text-zinc-500 dark:text-zinc-400">
          <Icon
            size={16}
            className="absolute left-0 top-0 text-zinc-500 dark:text-zinc-400"
          />
          {label}
        </dt>
        <dd
          className={cn(
            "mt-0.5 text-sm leading-5 wrap-anywhere",
            value === NOT_SET
              ? "text-zinc-500 dark:text-zinc-400"
              : "font-medium text-zinc-800 dark:text-zinc-200",
          )}
        >
          {value}
        </dd>
      </div>
    ))}
  </dl>
);
