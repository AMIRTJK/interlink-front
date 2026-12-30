import type { IHrDocument } from "@entities/hr";
import { formatDay } from "../../../EmployeePage/documentModel";
import { DocumentExpiry } from "../../../EmployeePage/ui/DocumentExpiry";
import { formatFileSize } from "../../lib";
import type { IDocumentItem } from "../../model";

interface IProps {
  item: IDocumentItem;
  file: IHrDocument;
}

const getFacts = ({ typeName }: IDocumentItem, file: IHrDocument) =>
  [
    { label: "Вид", value: typeName },
    { label: "Выдан", value: formatDay(file.issued_at) },
    { label: "Загрузил", value: file.uploader?.full_name ?? "" },
    { label: "Файл", value: file.original_name ?? "" },
    { label: "Размер", value: file.size_human || (file.size ? formatFileSize(file.size) : "") },
  ].filter(({ value }) => value);

export const ServerFacts = ({ item, file }: IProps) => (
  <div className="min-w-0">
    <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Сведения</h2>
    <dl className="mt-3 space-y-3">
      {getFacts(item, file).map(({ label, value }) => (
        <div key={label}>
          <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
          <dd className="wrap-anywhere text-[13px] font-medium text-slate-800 dark:text-slate-100">
            {value}
          </dd>
        </div>
      ))}
    </dl>
    <DocumentExpiry item={item} />
  </div>
);
