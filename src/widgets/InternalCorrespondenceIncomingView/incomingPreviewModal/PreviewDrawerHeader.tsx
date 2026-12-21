import { Users, X } from "lucide-react";

interface IProps {
  onClose: () => void;
}

export const PreviewDrawerHeader = ({ onClose }: IProps) => (
  <div
    style={{
      padding: "16px 20px",
      borderBottom: "1px solid var(--icvp-border)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    }}
  >
    <span
      style={{
        fontWeight: 600,
        fontSize: 14,
        color: "var(--icvp-text)",
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <Users size={16} style={{ color: "var(--th-accent-500)" }} />
      Этапы обработки документа
    </span>
    <button
      aria-label="Закрыть"
      type="button"
      onClick={onClose}
      style={{
        border: "none",
        background: "transparent",
        cursor: "pointer",
        color: "var(--icvp-text-4)",
        display: "flex",
      }}
    >
      <X size={18} />
    </button>
  </div>
);
