import React from "react";
import { ISearchItem, ISmartSearchModalProps } from "../model";
import { ErrorBoundary, renderBlockErrorFallback } from "../../ErrorBoundary";

interface IProps {
  item: ISearchItem | null;
  isDarkMode?: boolean;
  renderPreview?: ISmartSearchModalProps["renderPreview"];
}

export const SearchPreviewPanel: React.FC<IProps> = ({
  item,
  isDarkMode,
  renderPreview,
}) => {
  if (!item) {
    return (
      <div
        className={`flex flex-col h-full rounded-3xl border p-5 items-center justify-center ${
          isDarkMode
            ? "bg-th-raised border-th-high text-gray-500"
            : "bg-gray-50 border-gray-100 text-gray-300"
        }`}
      >
        <p className="text-sm font-medium">Выберите файл для предпросмотра</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div
        className={`flex-1 rounded-3xl border overflow-hidden relative ${
          isDarkMode
            ? "bg-th-raised border-th-high"
            : "bg-white border-gray-100"
        }`}
      >
        <ErrorBoundary
          name="search-preview"
          resetKey={item.id}
          fallback={renderBlockErrorFallback}
        >
          {renderPreview?.(item, isDarkMode)}
        </ErrorBoundary>
      </div>
    </div>
  );
};
