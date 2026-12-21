import { useEffect, type Dispatch, type SetStateAction } from "react";

interface IProps {
  onClose: () => void;
  sheetsCount: number;
  setCurrentPage: Dispatch<SetStateAction<number>>;
}

export const usePreviewKeyboard = ({
  onClose,
  sheetsCount,
  setCurrentPage,
}: IProps) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        setCurrentPage((p) => Math.min(sheetsCount - 1, p + 1));
      } else if (e.key === "ArrowLeft") {
        setCurrentPage((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, sheetsCount, setCurrentPage]);
};
