import { Popover } from "antd";
import { Check } from "lucide-react";
import { Avatar } from "../Avatar";
import { If } from "../If";
import { CARD_CLS, LABEL_CLS, type IAssignmentSignature } from "./model";

interface IProps {
  signature?: IAssignmentSignature;
  signerInitials: string;
}

export const AssignmentSignatureCard = ({ signature, signerInitials }: IProps) => (
  <div className={CARD_CLS}>
    <span className={LABEL_CLS}>Электронная цифровая подпись</span>
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <Avatar
          colleague={{
            id: signature?.signer.id,
            name: signature?.signer.fullName,
            photo: signature?.signer.photo,
            initials: signerInitials,
          }}
          className="w-8 h-8 text-xs"
          allowPreview={true}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
              {signature?.signer.fullName}
            </span>
            <If is={signature?.isSigned !== false}>
              <Check size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            </If>
          </div>
          <If is={Boolean(signature?.dateText)}>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {signature?.dateText}
            </p>
          </If>
        </div>
      </div>
      {signature?.onDetailsClick ? (
        <button
          type="button"
          onClick={signature.onDetailsClick}
          className="px-3 py-1 rounded-full text-[11px] font-medium border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors shrink-0 cursor-pointer outline-none!"
        >
          Детали
        </button>
      ) : (
        <Popover
          trigger="click"
          placement="topRight"
          content={
            <div className="text-xs space-y-1 max-w-[240px]">
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                {signature?.signer.fullName}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Статус ЭЦП: {signature?.isSigned !== false ? "Подтверждена" : "Не подписана"}
              </p>
              <If is={Boolean(signature?.dateText)}>
                <p className="text-slate-500 dark:text-slate-400">
                  Дата: {signature?.dateText}
                </p>
              </If>
            </div>
          }
        >
          <button
            type="button"
            className="px-3 py-1 rounded-full text-[11px] font-medium border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors shrink-0 cursor-pointer outline-none!"
          >
            Детали
          </button>
        </Popover>
      )}
    </div>
  </div>
);
