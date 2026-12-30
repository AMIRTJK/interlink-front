interface IProps {
  basis: string;
  points: string[];
}

const HEADING_CLASS = "text-sm font-semibold text-slate-800 dark:text-slate-100";
const TEXT_CLASS =
  "whitespace-pre-line wrap-anywhere text-[13px] leading-6 text-slate-700 dark:text-slate-200";
const EMPTY_CLASS = "mt-2 text-[13px] text-slate-600 dark:text-slate-300";

export const ServerOrderText = ({ basis, points }: IProps) => {
  const filled = points.filter((point) => point.trim());
  return (
    <>
      <div>
        <h2 className={HEADING_CLASS}>Основание</h2>
        {basis.trim() ? (
          <p className={`${TEXT_CLASS} mt-2`}>{basis}</p>
        ) : (
          <p className={EMPTY_CLASS}>Не указано</p>
        )}
      </div>
      <div>
        <h2 className={HEADING_CLASS}>Приказываю</h2>
        {filled.length > 0 ? (
          <ol className="mt-2 list-decimal space-y-2 pl-6 marker:text-slate-500 dark:marker:text-slate-400">
            {filled.map((point, index) => (
              // Пункты только читают, а одинаковые возможны: место в списке и есть ключ.
              <li key={`point-${index}`} className={TEXT_CLASS}>
                {point}
              </li>
            ))}
          </ol>
        ) : (
          <p className={EMPTY_CLASS}>Пунктов нет</p>
        )}
      </div>
    </>
  );
};
