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
            background: "#ECFDF5",
            color: T.success,
            borderRadius: 4,
            padding: "1px 6px",
            fontSize: 9,
            fontWeight: 700,
            border: "1px solid #A7F3D0",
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
  background: autofilled && isAutofilled ? "#F0FDF4" : T.surface,
  borderColor: autofilled && isAutofilled ? "#86EFAC" : T.border,
});
