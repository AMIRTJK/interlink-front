import { _axios, ApiRoutes, resolveMutationErrorMessage } from "@shared/api";
import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
  useQuery,
} from "@tanstack/react-query";
import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { useCallback, useMemo } from "react";
import { toast } from "@shared/lib/toast";
import { tokenControl } from "../tokenControl";

/* ===================== TYPES ===================== */
type TBaseRequest = Record<string, string | number | boolean | undefined | any>;

interface CustomAxiosRequestConfig<T = any> extends Omit<AxiosRequestConfig<T>, "headers"> {
  suppressErrorToast?: boolean;
  skipAuth?: boolean;
  headers?: Record<string, string>;
}

export interface IApiResponse<TData = any> {
  success: boolean;
  message: string;
  data: TData;
}

interface ISecondMutationQuery<TFirstData, TSecondData> {
  url: string | ((data: TFirstData) => string);
  method?: "GET" | "POST";
  paramsFromFirst?: (data: TFirstData) => any;
}

interface IUseMutationQueryOptions<TRequest = TBaseRequest, TData = any, TSecondData = any> {
  url: string | ((data: TRequest) => string);
  method: "POST" | "PUT" | "DELETE" | "GET" | "PATCH";
  messages?: {
    success?: string;
    suppressSuccessToast?: boolean;
    error?: string;
    /**
     * Не показывать тост с ошибкой: вызывающий код сам решает, что сказать
     * пользователю. Нужно там, где по коду ответа текст и действие разные
     * (например, 409 «версия изменилась» вместо серверного сообщения).
     */
    suppressErrorToast?: boolean;
    invalidate?: string[];
    onSuccessCb?: (data: any) => void;
    onErrorCb?: () => void;
  };
  transformBody?: (data: TRequest) => any;
  /**
   * Доп. настройки axios для основного запроса, вычисляемые по данным вызова.
   * Нужны, когда настройка своя у каждого mutate (например, onUploadProgress
   * отдельного файла), поэтому это функция, а не статичный объект.
   */
  requestConfig?: (data: TRequest) => Pick<AxiosRequestConfig, "onUploadProgress" | "signal">;
  queryParams?: Record<string, unknown>;
  queryOptions?: UseMutationOptions<any, AxiosError, TRequest, unknown>;
  secondQuery?: ISecondMutationQuery<TData, TSecondData>;
  skipAuth?: boolean;
  preload?: boolean;
  preloadConditional?: string[];
}

export const useMutationQuery = <
  TRequest = TBaseRequest,
  TData = any,
  TSecondData = any
>(
  options: IUseMutationQueryOptions<TRequest, TData, TSecondData>
) => {
  const { 
    url, 
    method, 
    messages, 
    queryOptions, 
    secondQuery, 
    skipAuth = false,
    preload,
    preloadConditional,
    queryParams,
    transformBody,
    requestConfig
  } = options;
  
  const queryClient = useQueryClient();

  const permissionsQuery = useQuery({
    queryKey: [ApiRoutes.FETCH_PERMISSIONS],
    queryFn: async () => {
      const headers: Record<string, string> = {};
      const token = tokenControl.get();
      if (token) headers.Authorization = `Bearer ${token}`;
      
      const response = await _axios(ApiRoutes.FETCH_PERMISSIONS, {
        method: "GET",
        headers,
      });
      return response.data.data;
    },
    enabled: !!preload && tokenControl.get() !== null,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const isAllowedResult = useMemo(() => {
    if (!preload) return true;
    if (permissionsQuery.isLoading) return false; 
    if (!permissionsQuery.isSuccess || !permissionsQuery.data) return false;
    if (!preloadConditional || !preloadConditional.length) return true;

    const currentPermissions = (permissionsQuery.data as { name: string }[]).map(p => p.name);
    return preloadConditional.every(perm => currentPermissions.includes(perm));
  }, [preload, permissionsQuery.isLoading, permissionsQuery.isSuccess, permissionsQuery.data, preloadConditional]);

  const mutationFn = useCallback(
    async (requestData: TRequest): Promise<TSecondData | TData> => {
      if (preload && !isAllowedResult) {
        const errorMsg = "У вас недостаточно прав для выполнения этой операции";
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }

      const firstUrl = typeof url === "function" ? url(requestData) : url;
      
      const firstResponse = await _axios<IApiResponse<TData>>({
        ...requestConfig?.(requestData),
        url: firstUrl,
        method,
        data: transformBody ? transformBody(requestData) : requestData,
        params: queryParams,
        suppressErrorToast: Boolean(messages?.suppressErrorToast),
        skipAuth,
      } as CustomAxiosRequestConfig);

      const firstBody = firstResponse.data;

      if (!firstBody.success) {
        throw new Error(
          firstBody.message || messages?.error || "Ошибка при выполнении операции",
        );
      }

      const firstData = firstBody.data;

      if (secondQuery) {
        const secondUrl = typeof secondQuery.url === "function" 
          ? secondQuery.url(firstData) 
          : secondQuery.url;
        
        const secondMethod = secondQuery.method || "GET";
        const secondParams = secondQuery.paramsFromFirst 
          ? secondQuery.paramsFromFirst(firstData) 
          : undefined;

        const secondResponse = await _axios<IApiResponse<TSecondData>>({
          url: secondUrl,
          method: secondMethod,
          [secondMethod === "POST" ? "data" : "params"]: secondParams,
          suppressErrorToast: Boolean(messages?.suppressErrorToast),
          skipAuth,
        } as CustomAxiosRequestConfig);

        const secondBody = secondResponse.data;

        if (!secondBody.success) {
          throw new Error(secondBody.message || "Ошибка при получении дополнительных данных");
        }

        return secondBody.data;
      }

      return firstData;
    },
    [url, method, skipAuth, messages, secondQuery, preload, isAllowedResult, queryParams, transformBody, requestConfig]
  );

  const mutation = useMutation({
    mutationFn,
    ...queryOptions,

    onSuccess: (finalData, variables, context) => {
      if (!messages?.suppressSuccessToast && method !== "GET") {
        toast.success(messages?.success || "Операция успешно выполнена");
      }

      messages?.onSuccessCb?.(finalData);
      queryOptions?.onSuccess?.(finalData, variables, context);

      if (messages?.invalidate) {
        messages.invalidate.forEach((key) => {
          queryClient.invalidateQueries({ queryKey: [key] });
        });

        const hasCorrespondence = messages.invalidate.some(
          (k) =>
            typeof k === "string" &&
            (k.includes("correspondence") || k.includes("internal"))
        );
        if (hasCorrespondence) {
          queryClient.invalidateQueries({
            predicate: (query) =>
              typeof query.queryKey[0] === "string" &&
              query.queryKey[0].includes("/structure"),
          });
        }
      }
    },

    onError: (error: AxiosError, variables, context) => {
      const isHandledUnauthorized =
        axios.isAxiosError(error) &&
        error.response?.status === 401 &&
        !skipAuth;

      if (
        !messages?.suppressErrorToast &&
        !axios.isCancel(error) &&
        !isHandledUnauthorized &&
        error.message !== "У вас недостаточно прав для выполнения этой операции"
      ) {
        toast.error(resolveMutationErrorMessage(error, messages?.error));
      }
      
      messages?.onErrorCb?.();
      queryOptions?.onError?.(error, variables, context);
    },
  });

  return {
    ...mutation,
    isAllowed: isAllowedResult, 
  };
};