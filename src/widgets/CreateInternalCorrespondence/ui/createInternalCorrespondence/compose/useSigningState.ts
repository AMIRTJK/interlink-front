import { useState } from "react";

import type { Approver, FinalSigner } from "../../../types";
import {
  DS_STAMP_DEFAULT_HEIGHT,
  DS_STAMP_DEFAULT_WIDTH,
} from "../stampGeometry";

/** Согласующие, подписывающий и плейсхолдер штампа ЭЦП. */
export const useSigningState = () => {
  const [approvers, setApprovers] = useState<Approver[]>([]);
  const [finalSigner, setFinalSigner] = useState<FinalSigner | null>(null);

  // Управление плавающим плейсхолдером ЭЦП ДО подписания
  const [stampVisible, setStampVisible] = useState(false);
  const [stampPos, setStampPos] = useState({ x: 40, y: 40 });
  const [stampSize, setStampSize] = useState({
    width: DS_STAMP_DEFAULT_WIDTH,
    height: DS_STAMP_DEFAULT_HEIGHT,
  });

  return {
    approvers,
    setApprovers,
    finalSigner,
    setFinalSigner,
    stampVisible,
    setStampVisible,
    stampPos,
    setStampPos,
    stampSize,
    setStampSize,
  };
};

export type TSigningState = ReturnType<typeof useSigningState>;
