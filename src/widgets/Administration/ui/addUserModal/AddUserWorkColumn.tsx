import { T, getRoleColor, inputStyle } from "../../theme/tokens";
import type { UserFormData } from "./addUserModalModel";
import { FieldLabel } from "./AddUserFieldHelpers";
import { autofillInputStyle } from "./addUserFieldStyles";

interface IProps {
  formData: UserFormData;
  setField: (key: keyof UserFormData, val: string) => void;
  isAutofilled: boolean;
  departments: { id: number; name: string }[];
  allRoleNames: string[];
  supervisorOptions: string[];
}

export function AddUserWorkColumn({
  formData,
  setField,
  isAutofilled,
  departments,
  allRoleNames,
  supervisorOptions,
}: IProps) {
  return (
    <div>
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: T.textSecondary,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom: 14,
        }}
      >
        Рабочая информация
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div>
          <FieldLabel text="Отдел" autofilled isAutofilled={isAutofilled} />
          <select
            value={formData.department}
            onChange={(e) => setField("department", e.target.value)}
            style={{
              ...autofillInputStyle(true, isAutofilled),
              cursor: "pointer",
            }}
          >
            <option value="">— Выберите отдел —</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel text="Должность" autofilled isAutofilled={isAutofilled} />
          <input
            value={formData.position}
            onChange={(e) => setField("position", e.target.value)}
            placeholder="Специалист"
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
        <div>
          <FieldLabel text="Роль" autofilled isAutofilled={isAutofilled} />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <select
              value={formData.role}
              onChange={(e) => setField("role", e.target.value)}
              style={{
                ...autofillInputStyle(true, isAutofilled),
                cursor: "pointer",
                flex: 1,
              }}
            >
              {allRoleNames.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {isAutofilled && formData.role && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "4px 8px",
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 600,
                  background: getRoleColor(formData.role).bg,
                  color: getRoleColor(formData.role).text,
                  border: `1px solid ${getRoleColor(formData.role).text}22`,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {formData.role}
              </span>
            )}
          </div>
        </div>
        <div>
          <FieldLabel text="Дата приёма на работу" autofilled isAutofilled={isAutofilled} />
          <input
            type="text"
            value={formData.joinedDate}
            onChange={(e) => setField("joinedDate", e.target.value)}
            placeholder="дд.мм.гггг"
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
        <div>
          <FieldLabel text="Непосредственный руководитель" autofilled isAutofilled={isAutofilled} />
          <select
            value={formData.supervisor}
            onChange={(e) => setField("supervisor", e.target.value)}
            style={{
              ...autofillInputStyle(true, isAutofilled),
              cursor: "pointer",
            }}
          >
            <option value="">— Выберите руководителя —</option>
            {supervisorOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel text="Статус" isAutofilled={isAutofilled} />
          <select
            value={formData.status}
            onChange={(e) => setField("status", e.target.value)}
            style={{ ...inputStyle, cursor: "pointer" }}
          >
            <option value="Активен">Активен</option>
            <option value="Неактивен">Неактивен</option>
            <option value="В отпуске">В отпуске</option>
            <option value="В командировке">В командировке</option>
          </select>
        </div>
        <div>
          <FieldLabel text="Корпоративный email" autofilled isAutofilled={isAutofilled} />
          <input
            type="email"
            value={formData.corpEmail}
            onChange={(e) => setField("corpEmail", e.target.value)}
            placeholder="ivanov@company.ru"
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
      </div>
    </div>
  );
}
