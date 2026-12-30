import { useState, type DragEvent } from "react";

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

/** Приём перетащенных файлов; `dropProps` вешается на всю зону. */
export const useFileDrop = (isEnabled: boolean, onFiles: (files: File[]) => void) => {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    // Отменяем и когда приём закрыт: иначе браузер открыл бы файл вместо портала.
    event.preventDefault();
    event.dataTransfer.dropEffect = isEnabled ? "copy" : "none";
    setIsOver(isEnabled);
  };

  const handleDragLeave = (event: DragEvent) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setIsOver(false);
  };

  const handleDrop = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    setIsOver(false);
    if (isEnabled) onFiles([...event.dataTransfer.files]);
  };

  return {
    isOver: isOver && isEnabled,
    dropProps: { onDragOver: handleDragOver, onDragLeave: handleDragLeave, onDrop: handleDrop },
  };
};
