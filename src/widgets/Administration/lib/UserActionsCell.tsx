import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { T } from "../theme/tokens";
import type { ExtUser } from "../model";

const actionMenuItemStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  borderRadius: 6,
  padding: "6px 8px",
  fontSize: 12,
  fontWeight: 500,
  color: T.textPrimary,
  textAlign: "left",
  cursor: "pointer",
  fontFamily: T.font,
  transition: "background 0.12s",
};

const actionMenuHover = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.style.background = T.hoverBg;
};

const actionMenuLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.style.background = "transparent";
};

interface IProps {
  user: ExtUser;
  idx: number;
  activeActionsUserId: string | null;
  setActiveActionsUserId: (id: string | null) => void;
  setProfileUser: (u: ExtUser) => void;
  addToast: (msg: string) => void;
}

export function UserActionsCell({
  user,
  idx,
  activeActionsUserId,
  setActiveActionsUserId,
  setProfileUser,
  addToast,
}: IProps) {
  return (
    <div style={{ position: "relative" }} onClick={(e) => e.stopPropagation()}>
      <button
        className={
          activeActionsUserId === user.id
            ? "admin__more-btn admin__more-btn--active"
            : "admin__more-btn"
        }
        onClick={() =>
          setActiveActionsUserId(
            activeActionsUserId === user.id ? null : user.id
          )
        }
      >
        <MoreHorizontal size={15} />
      </button>

      {activeActionsUserId === user.id && (
        <div
          className="ui-glass-overlay"
          style={{
            position: "absolute",
            ...(idx >= 5 ? { bottom: 40 } : { top: 40 }),
            right: 12,
            background: T.surface,
            border: `1px solid ${T.border}`,
            borderRadius: 8,
            boxShadow: T.shadowMd,
            zIndex: 950,
            minWidth: 130,
            padding: 4,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            animation: "fieldsSlideDown 120ms ease-out forwards",
          }}
        >
          <button
            onClick={() => {
              setProfileUser(user);
              setActiveActionsUserId(null);
            }}
            style={actionMenuItemStyle}
            onMouseEnter={actionMenuHover}
            onMouseLeave={actionMenuLeave}
          >
            Профиль
          </button>
          <button
            onClick={() => {
              addToast("Редактирование сотрудника временно недоступно");
              setActiveActionsUserId(null);
            }}
            style={actionMenuItemStyle}
            onMouseEnter={actionMenuHover}
            onMouseLeave={actionMenuLeave}
          >
            Редактировать
          </button>
          <button
            onClick={() => {
              addToast("Удаление сотрудника временно недоступно");
              setActiveActionsUserId(null);
            }}
            style={{ ...actionMenuItemStyle, color: T.danger }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = `${T.danger}0D`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            Удалить
          </button>
        </div>
      )}
    </div>
  );
}
