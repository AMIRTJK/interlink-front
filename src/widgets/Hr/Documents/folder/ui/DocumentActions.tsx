import { useState } from "react";
import { Copy, Download, Trash2 } from "lucide-react";
import { copyText } from "../../../common";
import { downloadHrDocument } from "../../../EmployeePage/api/downloadHrDocument";
import { IconButton } from "../../../Settings/common";
import type { IDocumentItem } from "../../model";
import { canRemoveDocument } from "../../storage";
import { buildCopyText } from "../lib";

interface IProps {
  item: IDocumentItem;
  onRemove: (item: IDocumentItem) => void;
}

/** Кнопки поверх растянутой ссылки документа. */
export const DocumentActions = ({ item, onRemove }: IProps) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const { local, server, title } = item;

  const handleDownload = async () => {
    if (!server) return;
    setIsDownloading(true);
    await downloadHrDocument(server);
    setIsDownloading(false);
  };

  return (
    <div className="relative z-10 flex shrink-0 items-center">
      <IconButton
        label={`Скопировать сведения: ${title}`}
        icon={<Copy size={15} />}
        onClick={() => copyText(buildCopyText(item), "Сведения о документе скопированы")}
      />
      {server && item.filesCount > 0 && (
        <IconButton
          label={`Скачать: ${title}`}
          icon={<Download size={15} />}
          onClick={handleDownload}
          disabled={isDownloading}
        />
      )}
      {local && canRemoveDocument(local) && (
        <IconButton
          label={`Удалить: ${title}`}
          icon={<Trash2 size={15} />}
          onClick={() => onRemove(item)}
          isDanger
        />
      )}
    </div>
  );
};
