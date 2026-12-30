import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const findPageLink = ({ target }: MouseEvent) => {
  const link = target instanceof Element ? target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement) || link.isContentEditable) return null;
  const isOtherTab = link.target !== "" && link.target !== "_self";
  if (isOtherTab || link.hasAttribute("download") || link.origin !== window.location.origin) {
    return null;
  }
  return link.pathname === window.location.pathname ? null : link;
};

/**
 * Предупреждает об уходе с несохранёнными правками. Роутер портала переходы не
 * блокирует, поэтому ссылки перехватываем сами; закрытие вкладки — за браузером.
 */
export const useLeaveGuard = (isDirty: boolean) => {
  const navigate = useNavigate();
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    if (!isDirty) return;
    const handleUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const handleClick = (event: MouseEvent) => {
      const isPlain = !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);
      if (event.button !== 0 || !isPlain) return;
      const link = findPageLink(event);
      if (!link) return;
      event.preventDefault();
      event.stopPropagation();
      setTarget(link.pathname + link.search + link.hash);
    };
    window.addEventListener("beforeunload", handleUnload);
    // Фаза перехвата: раньше обработчика самой ссылки роутера.
    document.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      document.removeEventListener("click", handleClick, true);
    };
  }, [isDirty]);

  return {
    isAsking: target !== null,
    stay: () => setTarget(null),
    leave: () => {
      if (target !== null) navigate(target);
    },
  };
};
