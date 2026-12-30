import type { ICreateOrderDTO } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { buildFormData, useMutationQuery } from "@shared/lib";
import { toOrderMultipartFields } from "../orderPayload";

interface IRequest {
  payload: ICreateOrderDTO;
  files: File[];
}

/** Создание приказа сразу на сервере: без редактора, версий и согласования. */
export const useCreateServerOrder = () =>
  useMutationQuery<IRequest>({
    url: ApiRoutes.CREATE_HR_ORDER,
    method: "POST",
    transformBody: ({ payload, files }) =>
      files.length > 0 ? buildFormData(toOrderMultipartFields(payload, files)) : payload,
    messages: {
      success: "Приказ создан",
      invalidate: [ApiRoutes.GET_HR_ORDERS],
    },
  });
