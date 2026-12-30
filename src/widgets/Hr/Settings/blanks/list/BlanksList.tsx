import { EmptyState } from "@shared/ui";
import { scrollToTop } from "../../common";
import { filterBlanks, type IBlanksListState } from "../lib";
import type { IBlank } from "../model";
import type { IBlankHandlers } from "./BlankActions";
import { BlankItem } from "./BlankItem";
import { BlankPreviewPanel } from "./BlankPreview";
import { BlanksToolbar } from "./BlanksToolbar";

interface IProps extends Omit<IBlankHandlers, "onSelect"> {
  blanks: IBlank[];
  state: IBlanksListState;
  onStateChange: (patch: Partial<IBlanksListState>) => void;
  onCreate: () => void;
}

export const BlanksList = ({ blanks, state, onStateChange, onCreate, ...handlers }: IProps) => {
  const visible = filterBlanks(blanks, state);
  const selected = visible.find((blank) => blank.id === state.selectedId) ?? visible[0];

  return (
    <div ref={scrollToTop} className="scroll-mt-5 space-y-4">
      <BlanksToolbar blanks={blanks} state={state} onChange={onStateChange} onCreate={onCreate} />
      {selected ? (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,33%)]">
          <section aria-label="Бланки" className="min-w-0">
            <div className="mb-2 flex justify-between gap-3 px-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="whitespace-nowrap">
                {state.view === "cards" ? "Бланки" : "Реестр бланков"} · {visible.length}
              </span>
              <span className="hidden truncate xl:block">Выберите бланк для просмотра</span>
            </div>
            <div
              className={
                state.view === "cards"
                  ? "grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 min-[1700px]:grid-cols-3"
                  : "grid gap-2"
              }
            >
              {visible.map((blank) => (
                <BlankItem
                  key={blank.id}
                  blank={blank}
                  view={state.view}
                  isSelected={blank.id === selected.id}
                  onSelect={({ id }) => onStateChange({ selectedId: id })}
                  {...handlers}
                />
              ))}
            </div>
          </section>
          <BlankPreviewPanel blank={selected} onFullscreen={() => handlers.onPreview(selected)} />
        </div>
      ) : blanks.length > 0 ? (
        <EmptyState title="Бланки не найдены" description="Измените поиск или вид бланка." />
      ) : (
        <EmptyState
          title="Бланков пока нет"
          description="Создайте первый бланк из заготовки или с чистого листа."
          actionText="Создать бланк"
          onAction={onCreate}
        />
      )}
    </div>
  );
};
