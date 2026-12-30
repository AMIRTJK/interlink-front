import { useEffect } from "react";

/** Сообщает окну о несохранённых изменениях; уход с экрана снимает отметку. */
export const useReportDirty = (isDirty: boolean, onDirtyChange: (isDirty: boolean) => void) => {
  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);
};
