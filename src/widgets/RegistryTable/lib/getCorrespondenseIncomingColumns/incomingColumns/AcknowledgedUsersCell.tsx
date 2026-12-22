import { Avatar, Tooltip } from "antd";
import { getInitials } from "@shared/lib";
import type { IAcknowledgedUser } from "../../registryRow";

interface IProps {
  users?: IAcknowledgedUser[];
}

export const AcknowledgedUsersCell = ({ users }: IProps) => {
  const list = Array.isArray(users) ? users : [];
  if (list.length === 0) return <>—</>;

  return (
    <Avatar.Group max={{ count: 3 }} size="small">
      {list.map((au) => {
        const u = au?.user || au;
        return (
          <Tooltip key={au?.id || u?.id} title={u?.full_name || "Сотрудник"}>
            <Avatar
              size="small"
              style={{ backgroundColor: "#229A2E" }}
              src={u?.photo_url || u?.photo_path || undefined}
            >
              {getInitials(u?.full_name, { fallback: "?", singleWordLetters: 2 })}
            </Avatar>
          </Tooltip>
        );
      })}
    </Avatar.Group>
  );
};
