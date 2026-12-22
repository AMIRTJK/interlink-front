import { lazy } from "react";

export const IncomingPreviewModal = lazy(() =>
  import("./IncomingPreviewModal").then((m) => ({
    default: m.IncomingPreviewModal,
  })),
);

export const LetterDetailsModal = lazy(() =>
  import("./incomingView/LetterDetailsModal").then((m) => ({
    default: m.LetterDetailsModal,
  })),
);

export const CreateAssignmentModal = lazy(() =>
  import("./CreateAssignmentModal").then((m) => ({
    default: m.CreateAssignmentModal,
  })),
);

export const InviteVisorModal = lazy(() =>
  import("./InviteVisorModal").then((m) => ({ default: m.InviteVisorModal })),
);

// Берём файл напрямую, а не через index профиля: индекс потянул бы вместе с
// окном весь личный кабинет.
export { FilePreviewModal } from "@features/Profile/ui/tabs/files/lazyModals";
