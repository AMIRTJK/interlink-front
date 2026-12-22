import type * as React from "react";
import { T, inputStyle } from "../../theme/tokens";

export const autofillInputStyle = (
  autofilled: boolean,
  isAutofilled: boolean,
): React.CSSProperties => ({
  ...inputStyle,
  background: autofilled && isAutofilled ? T.successSoft : T.surface,
  borderColor: autofilled && isAutofilled ? T.successBorder : T.border,
});
