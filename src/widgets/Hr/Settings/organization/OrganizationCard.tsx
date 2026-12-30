import { cn } from "@shared/lib";
import { HrSelect } from "../../common";
import { CARD_CLASS, HINT_CLASS, SECONDARY_BUTTON_CLASS } from "../common";
import { EMPTY_HEAD, type IOrganizationHead, type IOrganizationSettings } from "./model";
import { OrganizationForm } from "./OrganizationForm";
import { useOrganization, useOrganizations } from "./useOrganizations";

interface IProps {
  settings: IOrganizationSettings;
  onSelect: (id: number) => void;
  /** Вернёт `false`, если записать не удалось. */
  onSaveHead: (id: number, head: IOrganizationHead) => boolean;
  onDirtyChange: (isDirty: boolean) => void;
}

const NOT_SELECTED = "";

const LoadingRows = ({ label, count }: { label: string; count: number }) => (
  <div role="status" aria-label={label} className="space-y-3">
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className="h-9 animate-pulse rounded-xl bg-slate-500/10 motion-reduce:animate-none"
      />
    ))}
  </div>
);

const LoadError = ({ text, onRetry }: { text: string; onRetry: () => void }) => (
  <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-2">
    <p className="text-[13px] text-rose-600 dark:text-rose-400">{text}</p>
    <button type="button" onClick={onRetry} className={SECONDARY_BUTTON_CLASS}>
      Повторить
    </button>
  </div>
);

const OrganizationFields = ({ settings, onSelect, onSaveHead, onDirtyChange }: IProps) => {
  const { selectedId, heads } = settings;
  const list = useOrganizations();
  // Форма отправляет объект целиком, поэтому кэш при открытии всегда перепроверяется.
  const details = useOrganization(selectedId, 0);
  const organization = details.data;

  if (!list.data) {
    return list.isError ? (
      <LoadError
        text="Не удалось загрузить список организаций."
        onRetry={() => void list.refetch()}
      />
    ) : (
      <LoadingRows label="Загружаем организации" count={1} />
    );
  }

  const { items, total } = list.data;
  if (items.length === 0 && selectedId === null) {
    return <p className={HINT_CLASS}>Организаций пока нет.</p>;
  }

  const options = items.map(({ id, name }) => ({ value: String(id), label: name }));
  if (selectedId === null) {
    options.unshift({ value: NOT_SELECTED, label: "Выберите организацию" });
  } else if (items.every(({ id }) => id !== selectedId)) {
    options.unshift({ value: String(selectedId), label: `Организация №${selectedId}` });
  }

  return (
    <>
      <div>
        <HrSelect
          label="Организация"
          value={selectedId === null ? NOT_SELECTED : String(selectedId)}
          options={options}
          onChange={(value) => {
            if (value !== NOT_SELECTED && value !== String(selectedId)) onSelect(Number(value));
          }}
        />
        {total > items.length && (
          <p className={cn(HINT_CLASS, "mt-1")}>
            Показаны первые {items.length} организаций из {total}.
          </p>
        )}
      </div>
      {details.isLoading && <LoadingRows label="Загружаем реквизиты" count={5} />}
      {!details.isLoading && selectedId !== null && (details.isError || !organization) && (
        <LoadError
          text={
            organization
              ? "Не удалось обновить данные: показаны загруженные ранее."
              : "Не удалось загрузить реквизиты организации."
          }
          onRetry={() => void details.refetch()}
        />
      )}
      {organization && (
        <OrganizationForm
          key={organization.id}
          organization={organization}
          head={heads[organization.id] ?? EMPTY_HEAD}
          onSaveHead={(head) => onSaveHead(organization.id, head)}
          isRefreshing={details.isFetching}
          // Обновление уже запустила инвалидация — присоединяемся, а не шлём второй запрос.
          onReload={async () => (await details.refetch({ cancelRefetch: false })).isSuccess}
          onDirtyChange={onDirtyChange}
        />
      )}
    </>
  );
};

export const OrganizationCard = (props: IProps) => (
  <section aria-label="Реквизиты организации" className={cn(CARD_CLASS, "space-y-3.5 p-4 sm:p-5")}>
    <div>
      <h3 className="text-[15px] font-semibold">Реквизиты организации</h3>
      <p className={HINT_CLASS}>
        Сохранённые реквизиты выбранной организации подставляются на листы бланков.
      </p>
    </div>
    <OrganizationFields {...props} />
  </section>
);
