import { cn } from "@shared/lib";
import { FIELD_CLASS, LABEL_CLASS, Segmented } from "../../common";
import {
  LINE_VARIANTS,
  REQUISITE_KEYS,
  REQUISITE_LABELS,
  type IRequisitesBlock,
  type ISignatureBlock,
  type TBlock,
  type TBlockPatch,
} from "../model";
import { ImageFields } from "./ImageFields";
import { LINE_LABELS } from "./labels";
import { TextFields } from "./TextFields";

interface IFieldsProps<T extends TBlock> {
  block: T;
  onChange: (patch: TBlockPatch) => void;
}

const LINE_SEGMENTS = LINE_VARIANTS.map((value) => ({ value, label: LINE_LABELS[value] }));
const SIGNATURE_TEXT_MAX = 200;

const RequisitesFields = ({ block, onChange }: IFieldsProps<IRequisitesBlock>) => (
  <fieldset>
    <legend className={cn(LABEL_CLASS, "mb-1.5")}>Поля в блоке</legend>
    <div className="grid gap-1 min-[420px]:grid-cols-2">
      {REQUISITE_KEYS.map((key) => (
        <label
          key={key}
          className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-[13px] hover:bg-slate-500/10"
        >
          <input
            type="checkbox"
            checked={block.fields.includes(key)}
            onChange={(e) =>
              onChange({
                // Порядок полей — как в справочнике, а не как отмечали.
                fields: REQUISITE_KEYS.filter((item) =>
                  item === key ? e.target.checked : block.fields.includes(item),
                ),
              })
            }
            className="size-4 shrink-0 cursor-pointer accent-th-accent-600 outline-offset-2 outline-th-accent-500 focus-visible:outline-2"
          />
          {REQUISITE_LABELS[key]}
        </label>
      ))}
    </div>
  </fieldset>
);

const SignatureFields = ({ block, onChange }: IFieldsProps<ISignatureBlock>) => (
  <>
    <label className="block space-y-1">
      <span className={LABEL_CLASS}>Должность</span>
      <input
        value={block.jobTitle}
        maxLength={SIGNATURE_TEXT_MAX}
        onChange={(e) => onChange({ jobTitle: e.target.value })}
        className={cn(FIELD_CLASS, "h-9")}
      />
    </label>
    <label className="block space-y-1">
      <span className={LABEL_CLASS}>Расшифровка подписи</span>
      <input
        value={block.signer}
        maxLength={SIGNATURE_TEXT_MAX}
        onChange={(e) => onChange({ signer: e.target.value })}
        className={cn(FIELD_CLASS, "h-9")}
      />
    </label>
  </>
);

/** Свойства выбранного блока. */
export const BlockFields = ({ block, onChange }: IFieldsProps<TBlock>) => {
  switch (block.type) {
    case "text":
      return <TextFields block={block} onChange={onChange} />;
    case "image":
      return <ImageFields block={block} onChange={onChange} />;
    case "requisites":
      return <RequisitesFields block={block} onChange={onChange} />;
    case "line":
      return (
        <Segmented
          label="Вид линии"
          value={block.variant}
          segments={LINE_SEGMENTS}
          onChange={(variant) => onChange({ variant })}
        />
      );
    case "signature":
      return <SignatureFields block={block} onChange={onChange} />;
  }
};
