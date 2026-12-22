import { Fragment, memo } from "react";
import type { RegistryLayoutProps } from "./registryLayoutModel";
import { DocumentCard } from "./DocumentCard";
import { DocumentListItem } from "./DocumentListItem";
import { getEffectiveStatusData } from "./letterStatus";
import { useProgressiveCount } from "./useProgressiveCount";

interface IRowProps
  extends Pick<
    RegistryLayoutProps,
    "statusConfig" | "fieldConfig" | "onCardClick"
  > {
  document: RegistryLayoutProps["documents"][number];
  isBlockView: boolean;
  isHighlighted: boolean;
  activeTab?: RegistryLayoutProps["tabs"][number];
}

interface IProps extends Omit<IRowProps, "document" | "isHighlighted"> {
  documents: RegistryLayoutProps["documents"];
  highlightedId: string | null;
}

// Место ещё не нарисованных писем: без него страница на миг короче, и возврат
// из письма терял бы прежнее место прокрутки.
const LIST_PLACEHOLDER = <div className="h-[76px] mb-2" />;
const CARD_PLACEHOLDER = <div className="h-[306px]" />;

// memo — чтобы дорисовка остальных писем не перерисовывала первый экран.
const DocumentRow = memo(
  ({
    document,
    isBlockView,
    isHighlighted,
    activeTab,
    statusConfig,
    fieldConfig,
    onCardClick,
  }: IRowProps) => {
    const View = isBlockView ? DocumentCard : DocumentListItem;

    return (
      <View
        data={document}
        statusData={getEffectiveStatusData(
          document,
          statusConfig,
          fieldConfig?.isIncoming,
        )}
        onClick={() => onCardClick(document.id)}
        activeStatusData={activeTab}
        fieldConfig={fieldConfig}
        isHighlighted={isHighlighted}
      />
    );
  },
);

DocumentRow.displayName = "DocumentRow";

/**
 * Письма реестра. Сначала рисуется первый экран, остальные строки достраиваются
 * порциями. Виртуализацию (@tanstack/react-virtual) пробовали: создание строк на
 * лету делает прокрутку вдвое медленнее, чем готовые 100 строк.
 */
export const DocumentRows = ({
  documents,
  highlightedId,
  ...rowProps
}: IProps) => {
  const visibleCount = useProgressiveCount(documents.length);

  return documents.map((document, index) =>
    index < visibleCount ? (
      <DocumentRow
        key={document.id}
        {...rowProps}
        document={document}
        isHighlighted={!!highlightedId && String(document.id) === highlightedId}
      />
    ) : (
      <Fragment key={document.id}>
        {rowProps.isBlockView ? CARD_PLACEHOLDER : LIST_PLACEHOLDER}
      </Fragment>
    ),
  );
};
