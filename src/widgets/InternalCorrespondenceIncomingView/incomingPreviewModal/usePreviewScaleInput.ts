import React, { useState, useEffect } from "react";

export function usePreviewScaleInput(
  zoom: number,
  setZoom: React.Dispatch<React.SetStateAction<number>>
) {
  const [isScaleFocused, setIsScaleFocused] = useState(false);
  const [scaleInput, setScaleInput] = useState("");

  useEffect(() => {
    if (!isScaleFocused) {
      setScaleInput(`${Math.round(zoom * 100)}%`);
    }
  }, [zoom, isScaleFocused]);

  const handleScaleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleScaleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      commitScale(scaleInput);
      e.currentTarget.blur();
    } else if (e.key === "Escape") {
      setScaleInput(`${Math.round(zoom * 100)}%`);
      e.currentTarget.blur();
    }
  };

  return {
    scaleInput,
    handleScaleInputChange,
    handleScaleInputFocus,
    handleScaleInputBlur,
    handleScaleInputKeyDown,
  };
}
