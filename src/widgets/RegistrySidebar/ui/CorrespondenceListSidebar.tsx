import { ApiRoutes } from "@shared/api";
import { useGetQuery, cn, sortCorrespondenceById } from "@shared/lib";
import { Loader } from "@shared/ui";
import { useNavigate, useParams } from "react-router-dom";
import { AppRoutes } from "@shared/config";
import { useMemo } from "react";
import type { CorrespondenceResponse } from "@entities/correspondence";

type TListLetter = Pick<
  CorrespondenceResponse,
  "id" | "subject" | "sender_name" | "status" | "created_at" | "doc_date"
>;

// Список приходит в `data.items`, `data.data` либо сразу массивом в `data`.
interface ILetterListResponse {
  data?:
    | { items?: TListLetter[]; data?: TListLetter[] }
    | (TListLetter[] & { items?: undefined; data?: undefined });
}

const getStatusStyle = (status: string) => {
  const s = status?.toLowerCase() || "";
  if (s === "draft") return "bg-gray-200 text-gray-600 dark:bg-th-high dark:text-slate-300";
  if (s === "to_register") return "bg-th-accent-100 text-th-accent-600 dark:bg-th-accent-950/40 dark:text-th-accent-300";
  if (s === "to_execute") return "bg-[#FFA825] text-white";
  if (s === "registered") return "bg-[#7B54C4] text-white";
  return "bg-gray-100 text-gray-500 dark:bg-th-high dark:text-slate-400";
};

const getStatusName = (status: string) => {
  const map: Record<string, string> = {
    draft: "Черновик",
    to_register: "На регистрацию",
    to_execute: "На исполнении",
    executed: "Исполнено",
    registered: "Зарегистрировано",
  };
  return map[status] || status;
};

export const CorrespondenceListSidebar = ({
  variant = "horizontal",
}: {
  variant?: "horizontal" | "vertical";
}) => {
  const navigate = useNavigate();
  const { id } = useParams();

  const { data, isLoading } = useGetQuery<
    Record<string, unknown>,
    ILetterListResponse
  >({
    url: ApiRoutes.GET_CORRESPONDENCES,
    params: {
      kind: "incoming",
      page: 1,
      limit: 20,
    },
  });

  const list = useMemo(() => {
    const responseBody = data?.data;
    let rawItems: TListLetter[] = [];
    if (responseBody?.items && Array.isArray(responseBody.items)) {
      rawItems = responseBody.items;
    } else if (responseBody?.data && Array.isArray(responseBody.data)) {
      rawItems = responseBody.data;
    } else if (Array.isArray(responseBody)) {
      rawItems = responseBody;
    }
    return sortCorrespondenceById(rawItems);
  }, [data]);

  if (isLoading) {
    return (
      <div className="ui-glass w-full h-20 bg-white dark:bg-th-raised rounded-2xl p-4 flex items-center justify-center border border-gray-200 dark:border-th-high">
        <Loader />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "ui-glass w-full bg-slate-100/80 dark:bg-th-raised rounded-2xl overflow-hidden border border-gray-300/80 dark:border-th-high/80 shadow-md",
        variant === "horizontal" ? "flex flex-col" : "flex-1 flex flex-col h-full"
      )}
    >
      <div
        className={cn(
          "p-2 custom-scrollbar no-scrollbar",
          variant === "horizontal"
            ? "flex flex-row items-center gap-2 overflow-x-auto"
            : "flex-1 flex flex-col gap-2 overflow-y-auto"
        )}
      >
        {list.length > 0 ? (
          list.map((item) => {
            const isActive = String(item.id) === id;
            return (
              <div
                key={item.id}
                onClick={() =>
                  navigate(
                    AppRoutes.CORRESPONDENCE_INCOMING_SHOW.replace(
                      ":id",
                      String(item.id),
                    ),
                  )
                }
                className={cn(
                  "p-3 rounded-xl cursor-pointer border transition-all duration-200 shrink-0",
                  variant === "horizontal" ? "w-[280px]" : "w-full",
                  isActive
                    ? "bg-[#F2F5FF] dark:bg-th-accent-950/40 border-[#0037AF] shadow-sm ring-1 ring-[#0037AF]/20"
                    : "bg-white dark:bg-th-raised border-transparent hover:border-th-accent-300 hover:shadow-md"
                )}
              >
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div
                      className={cn(
                        "font-bold text-xs mb-1 line-clamp-1 leading-tight",
                        isActive ? "text-[#0037AF] dark:text-th-accent-300" : "text-gray-900 dark:text-slate-100"
                      )}
                    >
                      {item.subject || "Без темы"}
                    </div>
                    <div className="text-[10px] text-gray-400 dark:text-slate-500 mb-2 line-clamp-1">
                      {item.sender_name || "Отправитель не указан"}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-md text-[9px] font-medium truncate max-w-[60%]",
                        getStatusStyle(item.status)
                      )}
                    >
                      {getStatusName(item.status)}
                    </span>
                    <span className="text-[9px] text-gray-400 dark:text-slate-500 font-medium whitespace-nowrap ml-2">
                      {new Date(
                        item.created_at || item.doc_date,
                      ).toLocaleDateString("ru-RU")}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-center w-full py-4 text-gray-400 dark:text-slate-500">
            <p className="text-xs">Список писем пуст</p>
          </div>
        )}
      </div>
    </div>
  );
};
