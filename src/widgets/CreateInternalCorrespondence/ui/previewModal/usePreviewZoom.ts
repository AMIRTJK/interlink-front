import { useEffect, useState, type ChangeEvent, type KeyboardEvent, type RefObject } from "react";
import type { PageOrientation } from "../../types";

interface IProps {
  scrollRef: RefObject<HTMLDivElement | null>;
  pageWidth: number;
  pageHeight: number;
  sheetsCount: number;
  orientation: PageOrientation;
}

export const usePreviewZoom = ({
  scrollRef,
  pageWidth,
  pageHeight,
  sheetsCount,
  orientation,
}: IProps) => {
  const [zoom, setZoom] = useState(1);
  const [isScaleFocused, setIsScaleFocused] = useState(false);
  const [scaleInput, setScaleInput] = useState("");

  useEffect(() => {
    if (!isScaleFocused) {
      setScaleInput(`${Math.round(zoom * 100)}%`);
    }
  }, [zoom, isScaleFocused]);

  const handleScaleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9%]/g, "");
    setScaleInput(value);
  };

  const handleScaleInputFocus = () => {
    setIsScaleFocused(true);
    setScaleInput(Math.round(zoom * 100).toString());
  };

  const commitScale = (value: string) => {
    const numeric = parseInt(value.replace(/[^0-9]/g, ""), 10);
    if (!isNaN(numeric) && numeric > 0) {
      const clamped = Math.max(30, Math.min(300, numeric));
      setZoom(clamped / 100);
    } else {
      setScaleInput(`${Math.round(zoom * 100)}%`);
    }
  };

  const handleScaleInputBlur = () => {
    setIsScaleFocused(false);
    commitScale(scaleInput);
  };

  const handleScaleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      commitScale(scaleInput);
      e.currentTarget.blur();
    } else if (e.key === "Escape") {
      setScaleInput(`${Math.round(zoom * 100)}%`);
      e.currentTarget.blur();
    }
  };

  // «По размеру»: подгоняем лист так, чтобы он ЦЕЛИКОМ помещался в видимую
  // область прокрутки (и по ширине, и по высоте). Считаем по реальным размерам
  // вьюпорта за вычетом внутренних полей и округляем ВНИЗ — иначе лист на пару
  // пикселей вылезает за край и появляется лишний скролл при полном размере.
  const zoomToFit = () => {
    const vp = scrollRef.current;
    const PAD = 40; // p-4 контейнера (16px×2) + небольшой запас по краям
    const availW = (vp?.clientWidth ?? window.innerWidth) - PAD;
    const availH = (vp?.clientHeight ?? window.innerHeight - 160) - PAD;
    if (availW <= 0 || availH <= 0) return;
    const fitZoom = Math.min(availW / pageWidth, availH / pageHeight);
    setZoom(Math.max(0.3, Math.min(1.5, Math.floor(fitZoom * 100) / 100)));
  };

  useEffect(() => {
    if (sheetsCount) {
      setTimeout(zoomToFit, 50);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetsCount, orientation]);

  const zoomIn = () => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(2)));
  const zoomOut = () => setZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(2)));

  return {
    zoom,
    scaleInput,
    zoomIn,
    zoomOut,
    zoomToFit,
    handleScaleInputChange,
    handleScaleInputFocus,
    handleScaleInputBlur,
    handleScaleInputKeyDown,
  };
};
