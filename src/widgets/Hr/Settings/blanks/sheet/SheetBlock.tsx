import { useContext } from "react";
import { cn } from "@shared/lib";
import { RequisitesContext, type TRequisiteValues } from "../../organization/requisitesContext";
import {
  REQUISITE_KEYS,
  REQUISITE_LABELS,
  type IImageBlock,
  type TBlock,
  type TRequisiteKey,
} from "../model";

const TOKEN_PATTERN = new RegExp(`\\{(${Object.values(REQUISITE_LABELS).join("|")})\\}`, "g");

/** Незаполненный реквизит виден на листе как `[Организация]`. */
const showRequisite = (key: TRequisiteKey, values: TRequisiteValues) =>
  values[key] || `[${REQUISITE_LABELS[key]}]`;

const showTokens = (text: string, values: TRequisiteValues) =>
  text.replace(TOKEN_PATTERN, (token, label: string) => {
    const key = REQUISITE_KEYS.find((item) => REQUISITE_LABELS[item] === label);
    return key ? showRequisite(key, values) : token;
  });

const SheetImage = ({ block }: { block: IImageBlock }) => {
  const className = `hr-sheet__image hr-sheet__image--${block.align}`;
  // У свободного блока ширину задаёт само место на листе.
  const style = { width: block.placement ? "100%" : `${block.width}%` };
  return block.src ? (
    <img src={block.src} alt={block.fileName} draggable={false} className={className} style={style} />
  ) : (
    <div className={cn(className, "hr-sheet__image-stub")} style={style}>
      Место для изображения
    </div>
  );
};

/** Содержимое блока на бумаге — одно для миниатюры, просмотра и редактора. */
export const SheetBlock = ({ block }: { block: TBlock }) => {
  const requisites = useContext(RequisitesContext);
  switch (block.type) {
    case "text":
      return (
        <div
          className={cn(
            `hr-sheet__text hr-sheet__text--${block.size} hr-sheet__text--${block.color}`,
            block.isBold && "hr-sheet__text--bold",
          )}
          style={{ textAlign: block.align }}
        >
          {showTokens(block.text, requisites)}
        </div>
      );
    case "image":
      return <SheetImage block={block} />;
    case "requisites":
      return block.fields.length > 0 ? (
        <dl className="hr-sheet__requisites">
          {block.fields.map((key) => (
            <div key={key} className="contents">
              <dt>{REQUISITE_LABELS[key]}</dt>
              <dd>{showRequisite(key, requisites)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="hr-sheet__empty">Реквизиты не выбраны</p>
      );
    case "line":
      return <div className={`hr-sheet__line hr-sheet__line--${block.variant}`} />;
    case "signature":
      return (
        <div className="hr-sheet__signature">
          <span>{showTokens(block.jobTitle, requisites)}</span>
          <span className="hr-sheet__signature-line" />
          <span>{showTokens(block.signer, requisites)}</span>
        </div>
      );
  }
};
