import * as React from "react";
import { T, labelStyle, inputStyle } from "../../theme/tokens";

export function FieldLabel({
  text,
  autofilled,
  isAutofilled,
}: {
  text: string;
  autofilled?: boolean;
  isAutofilled: boolean;
}) {
  return (
    <label style={{ ...labelStyle, display: "flex", alignItems: "center" }}>
      <span>{text}</span>
      {autofilled && isAutofilled && (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 3,
            background: T.successSoft,
            color: T.success,
            borderRadius: 4,
            padding: "1px 6px",
            fontSize: 9,
            fontWeight: 700,
            border: `1px solid ${T.successBorder}`,
            marginLeft: 6,
          }}
        >
          Авт.
        </span>
      )}
    </label>
  );
}

export const autofillInputStyle = (
  autofilled: boolean,
  isAutofilled: boolean,
): React.CSSProperties => ({
  ...inputStyle,
  background: autofilled && isAutofilled ? T.successSoft : T.surface,
  borderColor: autofilled && isAutofilled ? T.successBorder : T.border,
});
