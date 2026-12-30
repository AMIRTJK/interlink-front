import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  FilePlus2,
  IndentDecrease,
  IndentIncrease,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  type LucideIcon,
} from "lucide-react";
import type { TTextAlign } from "../lib/useSelectionFormat";
import { LINE_HEIGHT_OPTIONS } from "../model";
import type { IToolbarProps } from "./model";
import { ToolbarButton } from "./ToolbarButton";
import { ToolbarGroup } from "./ToolbarGroup";
import { ToolbarMenu } from "./ToolbarMenu";

const ALIGNS: { value: TTextAlign; label: string; icon: LucideIcon }[] = [
  { value: "left", label: "По левому краю", icon: AlignLeft },
  { value: "center", label: "По центру", icon: AlignCenter },
  { value: "right", label: "По правому краю", icon: AlignRight },
  { value: "justify", label: "По ширине", icon: AlignJustify },
];

export const ParagraphGroups = ({
  commands,
  format,
  active,
}: Pick<IToolbarProps, "commands" | "format" | "active">) => (
  <>
    <ToolbarGroup label="Абзац">
      {ALIGNS.map(({ value, label, icon }) => (
        <ToolbarButton
          key={value}
          label={label}
          icon={icon}
          isActive={format.align === value}
          onClick={() => commands.setAlign(value)}
        />
      ))}
      <ToolbarMenu
        label="Межстрочный интервал"
        value={format.lineHeight}
        fallback={format.lineHeight.replace(".", ",")}
        options={LINE_HEIGHT_OPTIONS}
        onSelect={commands.setLineHeight}
        className="w-[70px]"
      />
      <ToolbarButton
        label="Уменьшить отступ"
        icon={IndentDecrease}
        onClick={() => commands.moveIndent(-1)}
      />
      <ToolbarButton
        label="Увеличить отступ"
        icon={IndentIncrease}
        onClick={() => commands.moveIndent(1)}
      />
      <ToolbarButton
        label="Абзац: отступы и интервалы"
        icon={Pilcrow}
        onClick={commands.paragraph.openParagraphDialog}
      />
    </ToolbarGroup>

    <ToolbarGroup label="Списки и вставка">
      <ToolbarButton
        label="Маркированный список"
        icon={List}
        isActive={active.insertUnorderedList ?? false}
        onClick={() => commands.exec("insertUnorderedList")}
      />
      <ToolbarButton
        label="Нумерованный список"
        icon={ListOrdered}
        isActive={active.insertOrderedList ?? false}
        onClick={() => commands.exec("insertOrderedList")}
      />
      <ToolbarButton label="Горизонтальная линия" icon={Minus} onClick={commands.insertLine} />
      <ToolbarButton label="Разрыв страницы" icon={FilePlus2} onClick={commands.insertPageBreak} />
    </ToolbarGroup>
  </>
);
