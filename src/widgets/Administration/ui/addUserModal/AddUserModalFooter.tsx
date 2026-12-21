import { Check } from "lucide-react";
import { T, cancelBtnStyle } from "../../theme/tokens";

interface IProps {
  onClose: () => void;
  hasSelectedEmployee: boolean;
  fio: string;
  canSubmit: boolean;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export function AddUserModalFooter({
  onClose,
  hasSelectedEmployee,
  fio,
  canSubmit,
  isSubmitting,
  onSubmit,
}: IProps) {
  return (
    <div
      style={{
        flexShrink: 0,
        padding: "0 24px",
        height: 60,
        borderTop: `1px solid ${T.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        background: T.surface,
      }}
    >
      <div
        style={{
          fontSize: 13,
          color: T.textSecondary,
          fontWeight: 500,
          minWidth: 0,
        }}
      >
        {hasSelectedEmployee ? (
          <span
            style={{ display: "flex", alignItems: "center", gap: 7 }}
          >
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: T.accentSoft,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 9,
                fontWeight: 700,
                color: T.accent,
                flexShrink: 0,
              }}
            >
              {fio
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <span style={{ fontWeight: 600, color: T.textPrimary }}>
              {fio || "—"}
            </span>
          </span>
        ) : (
          <span style={{ color: T.textFaint }}>Сотрудник не выбран</span>
        )}
      </div>
      <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
        <button onClick={onClose} style={cancelBtnStyle}>
          Отмена
        </button>
        <button
          onClick={onSubmit}
          disabled={!canSubmit || isSubmitting}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0 20px",
            height: 36,
            borderRadius: 8,
            border: "none",
            background: canSubmit ? T.accent : T.border,
            color: canSubmit ? "#fff" : T.textSecondary,
            fontSize: 13,
            fontWeight: 600,
            cursor: canSubmit ? "pointer" : "not-allowed",
            fontFamily: T.font,
            boxShadow: canSubmit ? `0 2px 8px rgb(var(--th-accent-rgb)/0.21)` : "none",
            transition: "background 0.15s, box-shadow 0.15s",
          }}
        >
          <Check size={14} />
          <span>Добавить пользователя</span>
        </button>
      </div>
    </div>
  );
}
