import { AlertTriangle, CheckCircle } from "lucide-react";
import { T, inputStyle } from "../../theme/tokens";

interface IProps {
  newFio: string;
  onNewFioChange: (val: string) => void;
  onNewSearch: () => void;
  newSearching: boolean;
  newSearchResult: "idle" | "found" | "notfound";
}

export function AddUserNewEmployeeSearch({
  newFio,
  onNewFioChange,
  onNewSearch,
  newSearching,
  newSearchResult,
}: IProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          type="text"
          placeholder="Введите ФИО нового сотрудника"
          value={newFio}
          onChange={(e) => onNewFioChange(e.target.value)}
          style={{ ...inputStyle, flex: 1 }}
        />
        <button
          onClick={onNewSearch}
          disabled={newSearching || !newFio.trim()}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            background: !newFio.trim() ? T.border : T.accent,
            color: !newFio.trim() ? T.textSecondary : "#fff",
            fontSize: 13,
            fontWeight: 600,
            cursor: newFio.trim() ? "pointer" : "not-allowed",
            fontFamily: T.font,
            whiteSpace: "nowrap",
            flexShrink: 0,
            transition: "background 0.15s",
          }}
        >
          {newSearching ? "Поиск..." : "Найти в системе"}
        </button>
      </div>
      {newSearchResult === "notfound" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 13px",
            borderRadius: 8,
            background: T.warningSoft,
            border: `1px solid ${T.warningBorder}`,
            fontSize: 13,
            color: T.warningText,
          }}
        >
          <AlertTriangle size={13} style={{ flexShrink: 0 }} />
          <span>Сотрудник не найден — заполните данные вручную</span>
        </div>
      )}
      {newSearchResult === "found" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 13px",
            borderRadius: 8,
            background: T.successSoft,
            border: `1px solid ${T.successBorder}`,
            fontSize: 13,
            color: T.successText,
          }}
        >
          <CheckCircle size={13} style={{ flexShrink: 0 }} />
          <span>Сотрудник найден — данные заполнены автоматически</span>
        </div>
      )}
    </div>
  );
}
