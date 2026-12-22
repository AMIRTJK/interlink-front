import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useUrlState } from "@shared/lib";

/**
 * `useUrlState` для вкладки личного кабинета. Уходящая вкладка ещё доигрывает
 * анимацию, когда адрес уже сменился: в чужой адрес она не пишет и чужих
 * параметров не читает, а держит последнее своё состояние.
 *
 * `pagePath` — маршрут вкладки из `AppRoutes`, `defaults` — константа модуля.
 */
export const useProfileUrlState = <T extends Record<string, string>>(
  pagePath: string,
  defaults: T,
) => {
  const { pathname } = useLocation();
  const [urlState, setUrlState] = useUrlState(defaults);
  const [ownState, setOwnState] = useState(urlState);
  const isOwnPage = pathname.startsWith(pagePath);

  if (isOwnPage && ownState !== urlState) setOwnState(urlState);

  const setState: typeof setUrlState = (patch) => {
    if (window.location.pathname.startsWith(pagePath)) setUrlState(patch);
  };

  return [isOwnPage ? urlState : ownState, setState] as const;
};
