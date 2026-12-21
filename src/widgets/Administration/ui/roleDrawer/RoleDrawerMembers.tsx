import { T, getRoleColor } from "../../theme/tokens";
import { Tooltip } from "@shared/ui";

interface IProps {
  roleName: string;
  userCount: number;
  memberInitials: string[];
}

export function RoleDrawerMembers({ roleName, userCount, memberInitials }: IProps) {
  const roleCfg = getRoleColor(roleName);

  return (
    <>
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: T.textSecondary,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom: 10,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span>Пользователи роли</span>
        <span
          style={{
            background: roleCfg.bg,
            color: roleCfg.text,
            borderRadius: 10,
            padding: "1px 8px",
            fontSize: 11,
            fontWeight: 700,
            textTransform: "none",
            letterSpacing: 0,
          }}
        >
          {userCount}
        </span>
      </div>
      <div>
        {userCount === 0 ? (
          <div
            style={{
              fontSize: 13,
              color: T.textSecondary,
              padding: "6px 0 10px",
              fontStyle: "italic",
            }}
          >
            Нет назначенных пользователей
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 6,
            }}
          >
            {memberInitials.map((initials, idx) => (
              <Tooltip key={`${initials}-${idx}`} title={initials}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: roleCfg.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 9,
                    fontWeight: 700,
                    color: roleCfg.text,
                    border: `1.5px solid ${T.surface}`,
                    flexShrink: 0,
                  }}
                >
                  {initials}
                </div>
              </Tooltip>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
