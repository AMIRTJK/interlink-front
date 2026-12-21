import { X } from "lucide-react";
import { T } from "../../theme/tokens";

interface IProps {
  onClose: () => void;
}

/** Шапка окна создания роли: заголовок, шаги мастера и кнопка закрытия. */
export function CreateRoleHeader({ onClose }: IProps) {
  return (
    <div
      style={{
        flexShrink: 0,
        padding: "0 24px",
        borderBottom: `1px solid ${T.border}`,
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <h2
          style={{
            margin: 0,
            fontSize: 17,
            fontWeight: 700,
            color: T.textPrimary,
            letterSpacing: "-0.02em",
          }}
        >
          Создание роли
        </h2>
        <p
          style={{ margin: "2px 0 0", fontSize: 13, color: T.textSecondary }}
        >
          Настройте название и права доступа
        </p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 20,
              background: T.accentSoft,
              color: T.accent,
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: T.accent,
                color: "#fff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 9,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              1
            </span>
            <span>Основная информация</span>
          </span>
          <span
            style={{
              width: 16,
              height: 1.5,
              background: T.border,
              display: "inline-block",
            }}
          />
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 20,
              background: T.hoverBg,
              color: T.textSecondary,
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: T.border,
                color: "#fff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 9,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              2
            </span>
            <span>Права доступа</span>
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label="Закрыть"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 32,
            height: 32,
            borderRadius: 8,
            border: `1px solid ${T.border}`,
            background: "transparent",
            color: T.textSecondary,
            cursor: "pointer",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              T.hoverBg;
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "transparent";
          }}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
