import { useQuery } from "@tanstack/react-query";
import { sanitizeHtml } from "@shared/lib";
import { BlockErrorFallback, Loader } from "@shared/ui";
import { openPage } from "../../service/openPage";
import { TEXTS } from "../../texts";
import { EditorSurface, type IPageEditorProps } from "./EditorSurface";

/**
 * Загружает содержимое страницы. Кэш выключен: пока страница закрыта, её могли
 * изменить, а старая разметка затёрла бы свежую. Перечитанная страница получает
 * новый редактор, а не подмену текста под кареткой.
 */
export const PageEditor = (props: IPageEditorProps) => {
  const { service, header } = props;
  const { page } = header;
  const { data, dataUpdatedAt, error, refetch } = useQuery({
    queryKey: service.getContentKey(page.key),
    queryFn: async () => {
      const content = await openPage(service.autosave, service.repository, page, (key) => {
        void service.publish(key);
      });
      return { title: content.title, html: sanitizeHtml(content.html) };
    },
    cacheTime: 0,
    staleTime: Infinity,
    networkMode: "always",
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  if (data) return <EditorSurface key={dataUpdatedAt} {...props} content={data} />;
  if (error) {
    return (
      <div className="p-6">
        <BlockErrorFallback title={TEXTS.pageLoadError} onRetry={() => void refetch()} />
      </div>
    );
  }
  return <Loader />;
};
