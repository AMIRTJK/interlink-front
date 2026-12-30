import { useFileBlob } from "../../api";
import type { IDocumentFile } from "../../model";
import { FilePreview } from "./FilePreview";

/** Рендерится с `key={file.id}`: просмотр прежнего файла не должен мелькнуть. */
export const LocalFilePreview = ({ file }: { file: IDocumentFile }) => {
  const { data, isFetching, refetch } = useFileBlob(file.id);
  return (
    <FilePreview
      name={file.name}
      mime={file.mime}
      blob={data}
      isLoading={isFetching && !data}
      onRetry={() => void refetch()}
    />
  );
};
