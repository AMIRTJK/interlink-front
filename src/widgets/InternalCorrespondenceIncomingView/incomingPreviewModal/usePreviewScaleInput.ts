import React, { useState } from "react";

export function usePreviewScaleInput(
  zoom: number,
  setZoom: React.Dispatch<React.SetStateAction<number>>
) {
  const [isScaleFocused, setIsScaleFocused] = useState(false);
  const [draftScaleInput, setDraftScaleInput] = useState("");
  const scaleInput = isScaleFocused
    ? draftScaleInput
    : `${Math.round(zoom * 100)}%`;

  const handleScaleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9%]/g, "");
    setDraftScaleInput(value);
  };

  const handleScaleInputFocus = () => {
    setIsScaleFocused(true);
    setDraftScaleInput(Math.round(zoom * 100).toString());
  };

  const commitScale = (value: string) => {
    const numeric = parseInt(value.replace(/[^0-9]/g, ""), 10);
    if (!isNaN(numeric) && numeric > 0) {
      const clamped = Math.max(30, Math.min(300, numeric));
      setZoom(clamped / 100);
    } else {
      setDraftScaleInput(`${Math.round(zoom * 100)}%`);
    }
  };

  const handleScaleInputBlur = () => {
    setIsScaleFocused(false);
    commitScale(draftScaleInput);
  };

  const handleScaleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      commitScale(draftScaleInput);
      e.currentTarget.blur();
    } else if (e.key === "Escape") {
      setDraftScaleInput(`${Math.round(zoom * 100)}%`);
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
