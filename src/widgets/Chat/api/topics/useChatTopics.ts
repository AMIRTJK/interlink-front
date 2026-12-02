import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { _axios } from "@shared/api";
import { useMutationQuery } from "@shared/lib";
import { chatUrls } from "../chatUrls";
import {
  DEFAULT_TOPIC,
  TOPICS_PER_PAGE,
  type ICreateTopicPayload,
  type IDeleteTopicPayload,
  type IMoveMessagePayload,
  type ITopic,
  type TTopicStatus,
  type TUpdateTopicPayload,
} from "./model";
import {
  applyMessageMoved,
  applyTopicDeleted,
  invalidateTopics,
  setTopicsInCache,
} from "./topicCache";
import { collectTopics, mergeTopics, normalizeTopic } from "./topicsParser";

const ONLY_DEFAULT_TOPIC: ITopic[] = [DEFAULT_TOPIC];
const PARAMS = { per_page: TOPICS_PER_PAGE };

/**
 * Список топиков беседы. Берём `useQuery` напрямую, а не `useGetQuery`: полоса
 * вкладок показывает все топики сразу, поэтому страницы обоих статусов
 * собираются в один список. Ключ собран как у `useGetQuery`.
 */
export const useChatTopics = (conversationId: number | null) => {
  const queryClient = useQueryClient();
  const url = conversationId ? chatUrls.topics(conversationId) : "";

  const query = useQuery({
    queryKey: [url, PARAMS, true],
    queryFn: async ({ signal }) => {
      const load = (status: TTopicStatus) =>
        collectTopics(
          async (page) => {
            const response = await _axios.get(url, {
              params: { ...PARAMS, status, ...page },
              signal,
            });
            return response.data as unknown;
          },
          status,
          TOPICS_PER_PAGE,
        );
      const [open, closed] = await Promise.all([load("open"), load("closed")]);
      return mergeTopics(open, closed);
    },
    enabled: !!conversationId,
    // События других бесед сюда не доходят — при открытии беседы список перечитываем.
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const topics = useMemo(
    () => (query.data ? [DEFAULT_TOPIC, ...query.data] : ONLY_DEFAULT_TOPIC),
    [query.data],
  );

  const create = useMutationQuery<ICreateTopicPayload, unknown>({
    url: (payload) => chatUrls.topics(payload.conversationId),
    method: "POST",
    transformBody: ({ title }) => ({ title }),
    messages: { suppressSuccessToast: true },
    queryOptions: {
      onSuccess: (data: unknown, { conversationId: id }) => {
        const topic = normalizeTopic(data);
        if (topic) {
          setTopicsInCache(queryClient, id, (list) =>
            list.some((item) => item.id === topic.id) ? list : mergeTopics([...list, topic], []),
          );
        }
        invalidateTopics(queryClient, id);
      },
    },
  });

  const update = useMutationQuery<TUpdateTopicPayload, unknown>({
    url: (payload) => chatUrls.topic(payload.topicId),
    method: "PATCH",
    transformBody: ({ title, status }) => (status ? { status } : { title }),
    messages: { suppressSuccessToast: true },
    queryOptions: {
      onSuccess: (_data: unknown, payload) => {
        const { title, status } = payload;
        setTopicsInCache(queryClient, payload.conversationId, (list) =>
          mergeTopics(
            list.map((topic) =>
              topic.id === payload.topicId
                ? { ...topic, ...(title ? { title } : {}), ...(status ? { status } : {}) }
                : topic,
            ),
            [],
          ),
        );
        invalidateTopics(queryClient, payload.conversationId);
      },
    },
  });

  const remove = useMutationQuery<IDeleteTopicPayload, unknown>({
    url: (payload) => chatUrls.topic(payload.topicId),
    method: "DELETE",
    transformBody: () => undefined,
    messages: { suppressSuccessToast: true },
    queryOptions: {
      onSuccess: (_data: unknown, payload) =>
        applyTopicDeleted(queryClient, {
          conversation_id: payload.conversationId,
          topic_id: payload.topicId,
          destination_topic_id: null,
        }),
    },
  });

  const move = useMutationQuery<IMoveMessagePayload, unknown>({
    url: (payload) => chatUrls.messageTopic(payload.messageId),
    method: "PATCH",
    transformBody: ({ topicId }) => ({ topic_id: topicId }),
    messages: { suppressSuccessToast: true },
    queryOptions: {
      onSuccess: (_data: unknown, payload) =>
        applyMessageMoved(queryClient, {
          conversation_id: payload.conversationId,
          message_id: payload.messageId,
          from_topic_id: payload.fromTopicId,
          topic_id: payload.topicId,
        }),
    },
  });

  return {
    topics,
    /** Список уже приходил с сервера: можно судить, существует ли топик. */
    isLoaded: !!query.data || query.isError,
    isLoading: query.isLoading && !!conversationId,
    isError: query.isError,
    refetchTopics: query.refetch,
    createTopic: create.mutate,
    updateTopic: update.mutate,
    deleteTopic: remove.mutate,
    moveMessage: move.mutate,
    isMutating: create.isLoading || update.isLoading || remove.isLoading,
  };
};
