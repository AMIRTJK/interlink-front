import { INameId } from "@shared/types/global";

interface INameListResponse {
  data?: { data?: INameId[] };
}

export const transformResponse = (response: unknown) => {
  const envelope = response as INameListResponse | null | undefined;
  let items: INameId[] = [];

  if (envelope?.data?.data && Array.isArray(envelope.data.data)) {
    items = envelope.data.data;
  } else if (envelope?.data && Array.isArray(envelope.data)) {
    items = envelope.data;
  } else if (Array.isArray(response)) {
    items = response;
  }

  return items.map((item) => ({
    value: item.id,
    label: item.name,
  }));
};
