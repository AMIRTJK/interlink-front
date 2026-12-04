import { Modal } from "antd";
import { useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { VisorCandidatePicker } from "./VisorCandidatePicker";
import { getVisorInvalidateKeys } from "./visorInvalidateKeys";
import type { IVisorUser } from "./model";

interface IProps {
  open: boolean;
  onClose: () => void;
  correspondenceId: string | number;
  visors: IVisorUser[];
}

/** Приглашение визирующего из меню «Действие». Панель у редактора только показывает список. */
export const InviteVisorModal = ({ open, onClose, correspondenceId, visors }: IProps) => {
  const docId = String(correspondenceId || "");

  const { mutate: inviteVisor, isPending: isInviting } = useMutationQuery<{
    user_id: number;
  }>({
    url: ApiRoutes.INTERNAL_VISORS.replace(":id", docId),
    method: "POST",
    messages: {
      success: "Визирующий приглашён",
      error: "Не удалось пригласить визирующего",
      invalidate: getVisorInvalidateKeys(docId),
    },
    queryOptions: { onSuccess: onClose },
  });

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={440}
      destroyOnHidden
      title="Пригласить визирующего"
    >
      <div className="flex flex-col gap-3 pt-2 text-left">
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed m-0">
          Письмо появится у визирующего во «Входящих», после чего по нему можно будет
          создать поручение.
        </p>
        <VisorCandidatePicker
          correspondenceId={correspondenceId}
          invitedIds={visors.map((visor) => visor.id)}
          isInviting={isInviting}
          onInvite={(user) => inviteVisor({ user_id: user.id })}
        />
      </div>
    </Modal>
  );
};
