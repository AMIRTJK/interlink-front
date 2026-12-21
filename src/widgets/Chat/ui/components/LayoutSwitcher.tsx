import React from "react";
import { PanelLeft, PanelRight, PanelTop, PanelBottom } from "lucide-react";
import { LayoutPosition } from "../../model";
import { Tooltip } from "@shared/ui";

const LAYOUT_BUTTONS: {
  pos: LayoutPosition;
  Icon: React.ElementType;
  label: string;
}[] = [
  {
    pos: "left",
    Icon: PanelLeft,
    label: "Chat list left",
  },
  {
    pos: "right",
    Icon: PanelRight,
    label: "Chat list right",
  },
  {
    pos: "top",
    Icon: PanelTop,
    label: "Chat list top",
  },
  {
    pos: "bottom",
    Icon: PanelBottom,
    label: "Chat list bottom",
  },
];

interface LayoutSwitcherProps {
  layout: LayoutPosition;
  onChange: (pos: LayoutPosition) => void;
  isDark: boolean;
}

export const LayoutSwitcher: React.FC<LayoutSwitcherProps> = ({
  layout,
  onChange,
}) => (
  <div
    className="flex items-center gap-0.5 rounded-xl p-1"
    style={{
      background: "var(--th-hover-bg)",
      border: "1px solid var(--th-sidebar-border)",
    }}
  >
    {LAYOUT_BUTTONS.map(({ pos, Icon, label }) => (
      <Tooltip key={pos} title={label}>
        <button
          onClick={() => onChange(pos)}
          aria-label={label}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ease-in-out hover:scale-110 cursor-pointer"
          style={
            layout === pos
              ? {
                  background:
                    "linear-gradient(135deg, rgb(var(--th-accent-rgb)), rgb(var(--th-accent-3-rgb)))",
                  color: "var(--th-on-accent)",
                  boxShadow: "0 2px 8px rgb(var(--th-accent-rgb) / 0.3)",
                }
              : {
                  background: "transparent",
                  color: "var(--th-text-muted)",
                }
          }
        >
          <Icon className="w-4.5 h-4.5" />
        </button>
      </Tooltip>
    ))}
  </div>
);
