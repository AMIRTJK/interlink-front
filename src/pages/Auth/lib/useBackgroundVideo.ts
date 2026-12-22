import { useEffect, useState } from "react";
import { preloadOnIdle } from "@shared/lib";

// Network Information API есть только в Chromium и не описан в lib.dom.
interface INetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const SLOW_CONNECTIONS = ["slow-2g", "2g", "3g"];

const isTrafficLimited = () => {
  const { connection } = navigator as Navigator & {
    connection?: INetworkInformation;
  };
  if (!connection) return false;
  return (
    connection.saveData === true ||
    SLOW_CONNECTIONS.includes(connection.effectiveType ?? "")
  );
};

/**
 * Можно ли подключать фоновое видео. Становится true только в простое после
 * первой отрисовки, чтобы ролик не спорил за сеть с формой и постером; при
 * «уменьшении движения», экономии трафика и медленной сети остаётся постер.
 */
export const useBackgroundVideo = (): boolean => {
  const [isIdle, setIsIdle] = useState(false);
  const [isMotionReduced, setIsMotionReduced] = useState(
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    const handleChange = () => setIsMotionReduced(media.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (isTrafficLimited()) return;
    return preloadOnIdle(async () => setIsIdle(true));
  }, []);

  return isIdle && !isMotionReduced;
};
