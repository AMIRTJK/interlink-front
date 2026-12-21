import { X } from "lucide-react";
import { T } from "../../theme/tokens";

export function AddUserModalHeader({ onClose }: { onClose: () => void }) {
  return (
    <div
      style={{
        flexShrink: 0,
        padding: "0 24px",
        height: 64,
        borderBottom: `1px solid ${T.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <h2
        style={{
          margin: 0,
          fontSize: 17,
          fontWeight: 700,
          color: T.textPrimary,
          letterSpacing: "-0.02em",
        }}
      >
        Добавление пользователя
      </h2>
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
  );
}
