import {
  Baseline,
  Bold,
  Highlighter,
  Italic,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Subscript,
  Superscript,
  Underline,
  Undo2,
} from "lucide-react";
import { toPoints } from "../lib/points";
import {
  BLOCK_STYLES,
  FONT_OPTIONS,
  FONT_SIZE_OPTIONS,
  HIGHLIGHT_COLORS,
  TEXT_COLOR,
  TEXT_COLORS,
} from "../model";
import { ColorMenu } from "./ColorMenu";
import type { IToolbarProps } from "./model";
import { ToolbarButton } from "./ToolbarButton";
import { ToolbarGroup } from "./ToolbarGroup";
import { ToolbarMenu } from "./ToolbarMenu";

export const TextGroups = ({ commands, format, active, fontSize, canUndo, canRedo }: IToolbarProps) => {
  const { exec } = commands;
  return (
    <>
      <ToolbarGroup label="История правок">
        <ToolbarButton
          label="Отменить (Ctrl+Z)"
          icon={Undo2}
          onClick={commands.undo}
          disabled={!canUndo}
        />
        <ToolbarButton
          label="Повторить (Ctrl+Y)"
          icon={Redo2}
          onClick={commands.redo}
          disabled={!canRedo}
        />
      </ToolbarGroup>

      <ToolbarGroup label="Стиль и шрифт">
        <ToolbarMenu
          label="Стиль абзаца"
          value={format.block}
          fallback="Обычный"
          options={BLOCK_STYLES}
          onSelect={commands.setBlockStyle}
          className="w-32"
        />
        <ToolbarMenu
          label="Шрифт"
          value={format.font}
          fallback={format.font}
          options={FONT_OPTIONS}
          onSelect={(font) => exec("fontName", font)}
          className="w-40"
        />
        <ToolbarMenu
          label="Размер, пт"
          value={toPoints(fontSize)}
          fallback={toPoints(fontSize) || "—"}
          options={FONT_SIZE_OPTIONS}
          onSelect={commands.setFontSize}
          className="w-16"
        />
      </ToolbarGroup>

      <ToolbarGroup label="Начертание">
        <ToolbarButton
          label="Полужирный (Ctrl+B)"
          icon={Bold}
          isActive={active.bold ?? false}
          onClick={() => exec("bold")}
        />
        <ToolbarButton
          label="Курсив (Ctrl+I)"
          icon={Italic}
          isActive={active.italic ?? false}
          onClick={() => exec("italic")}
        />
        <ToolbarButton
          label="Подчёркнутый (Ctrl+U)"
          icon={Underline}
          isActive={active.underline ?? false}
          onClick={() => exec("underline")}
        />
        <ToolbarButton
          label="Зачёркнутый"
          icon={Strikethrough}
          isActive={active.strikeThrough ?? false}
          onClick={() => exec("strikeThrough")}
        />
        <ToolbarButton
          label="Подстрочный"
          icon={Subscript}
          isActive={format.isSubscript}
          onClick={() => exec("subscript")}
        />
        <ToolbarButton
          label="Надстрочный"
          icon={Superscript}
          isActive={format.isSuperscript}
          onClick={() => exec("superscript")}
        />
        <ColorMenu
          label="Цвет текста"
          icon={Baseline}
          colors={TEXT_COLORS}
          resetText="Авто"
          resetValue={TEXT_COLOR}
          onSelect={(color) => exec("foreColor", color)}
        />
        <ColorMenu
          label="Выделение цветом"
          icon={Highlighter}
          colors={HIGHLIGHT_COLORS}
          resetText="Без выделения"
          resetValue="transparent"
          onSelect={(color) => exec("hiliteColor", color)}
        />
        <ToolbarButton
          label="Очистить форматирование"
          icon={RemoveFormatting}
          onClick={commands.clear}
        />
      </ToolbarGroup>
    </>
  );
};
