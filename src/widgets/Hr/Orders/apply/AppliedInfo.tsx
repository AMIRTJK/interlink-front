import { formatMoment } from "../../Documents/document/lib";
import type { IOrderApplication } from "../model";
import { ChangeList } from "./ChangeList";

interface IProps {
  application: IOrderApplication;
  isCancelled: boolean;
}

const TEXT_CLASS = "wrap-anywhere text-xs leading-5 text-slate-600 dark:text-slate-300";

/** Что приказ изменил в карточке, кто и когда это сделал. */
export const AppliedInfo = ({ application: { at, author, changes }, isCancelled }: IProps) => (
  <>
    <p className={TEXT_CLASS}>
      Применён: {author} · {formatMoment(at)}
    </p>
    {changes.length > 0 ? (
      <ChangeList changes={changes} />
    ) : (
      <p className={TEXT_CLASS}>Карточка уже соответствовала приказу и не менялась.</p>
    )}
    {isCancelled && changes.length > 0 && (
      <p className={TEXT_CLASS}>
        Приказ отменён, но карточка осталась изменённой. При необходимости верните прежние значения
        вручную.
      </p>
    )}
  </>
);
