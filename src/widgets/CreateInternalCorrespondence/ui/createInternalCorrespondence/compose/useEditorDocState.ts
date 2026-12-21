import { useState } from "react";

/** Содержимое холста, число листов и размер шрифта тулбара. */
export const useEditorDocState = () => {
  const [fontSize, setFontSize] = useState("14");
  const [showFontSizeDropdown, setShowFontSizeDropdown] = useState(false);
  const [editorContent, setEditorContent] = useState<string>("");
  const [pageCount, setPageCount] = useState(1);
  // Индекс страницы, для которой показываем подтверждение удаления
  const [pageToDelete, setPageToDelete] = useState<number | null>(null);

  return {
    fontSize,
    setFontSize,
    showFontSizeDropdown,
    setShowFontSizeDropdown,
    editorContent,
    setEditorContent,
    pageCount,
    setPageCount,
    pageToDelete,
    setPageToDelete,
  };
};

export type TEditorDocState = ReturnType<typeof useEditorDocState>;
