import { T } from "../../theme/tokens";
import type { UserFormData } from "./addUserModalModel";
import { FieldLabel } from "./AddUserFieldHelpers";
import { autofillInputStyle } from "./addUserFieldStyles";

interface IProps {
  formData: UserFormData;
  setField: (key: keyof UserFormData, val: string) => void;
  isAutofilled: boolean;
}

export function AddUserPersonalColumn({ formData, setField, isAutofilled }: IProps) {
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
        Персональная информация
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div>
          <FieldLabel text="ФИО" autofilled isAutofilled={isAutofilled} />
          <input
            value={formData.fio}
            onChange={(e) => setField("fio", e.target.value)}
            placeholder="Иванов Иван Иванович"
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
        <div>
          <FieldLabel text="Дата рождения" autofilled isAutofilled={isAutofilled} />
          <input
            type="text"
            value={formData.dob}
            onChange={(e) => setField("dob", e.target.value)}
            placeholder="дд.мм.гггг"
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
        <div>
          <FieldLabel text="Пол" autofilled isAutofilled={isAutofilled} />
          <select
            value={formData.gender}
            onChange={(e) => setField("gender", e.target.value)}
            style={{
              ...autofillInputStyle(true, isAutofilled),
              cursor: "pointer",
            }}
          >
            <option value="Мужской">Мужской</option>
            <option value="Женский">Женский</option>
          </select>
        </div>
        <div>
          <FieldLabel text="ИНН" autofilled isAutofilled={isAutofilled} />
          <input
            value={formData.inn}
            onChange={(e) => setField("inn", e.target.value)}
            placeholder="000000000000"
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
        <div>
          <FieldLabel text="Контактный телефон" autofilled isAutofilled={isAutofilled} />
          <input
            value={formData.phone}
            onChange={(e) => setField("phone", e.target.value)}
            placeholder="+7 (___) ___-__-__"
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
        <div>
          <FieldLabel text="Email" autofilled isAutofilled={isAutofilled} />
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setField("email", e.target.value)}
            placeholder="ivanov@company.ru"
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
        <div>
          <FieldLabel text="Адрес" autofilled isAutofilled={isAutofilled} />
          <input
            value={formData.address}
            onChange={(e) => setField("address", e.target.value)}
            placeholder="г. Москва, ул. ..."
            style={autofillInputStyle(true, isAutofilled)}
          />
        </div>
      </div>
    </div>
  );
}
