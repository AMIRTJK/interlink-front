import type { ReactNode } from "react";
import { ConfigProvider } from "antd";
import "./style.css";

interface IProps {
  /** В окнах табеля кнопки скруглены как поля, на остальных экранах — сильнее. */
  buttonRadius?: number;
  children: ReactNode;
}

const FIELD_RADIUS = 10;
const BUTTON_RADIUS = 16;
const OPTION_BG = "rgb(var(--th-accent-rgb) / 0.1)";

/** Высота и скругления полей и кнопок из макета; цвета остаются от темы портала. */
export const FormTheme = ({ buttonRadius = BUTTON_RADIUS, children }: IProps) => (
  <ConfigProvider
    theme={{
      token: { borderRadius: FIELD_RADIUS, controlHeight: 36 },
      components: {
        Button: { borderRadius: buttonRadius, fontWeight: 500 },
        Select: {
          optionActiveBg: OPTION_BG,
          optionSelectedBg: OPTION_BG,
          optionSelectedFontWeight: 400,
        },
      },
    }}
  >
    <div className="hr-form">{children}</div>
  </ConfigProvider>
);
