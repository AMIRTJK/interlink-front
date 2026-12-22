import { lazy } from "react";

export const ApprovalConfirmModal = lazy(() =>
  import("./ApprovalConfirmModal").then((m) => ({
    default: m.ApprovalConfirmModal,
  })),
);

export const CancelSignatureModal = lazy(() =>
  import("./CancelSignatureModal").then((m) => ({
    default: m.CancelSignatureModal,
  })),
);

export const DeclineReasonModal = lazy(() =>
  import("./DeclineReasonModal").then((m) => ({
    default: m.DeclineReasonModal,
  })),
);

export const RecipientSelectModal = lazy(() =>
  import("./RecipientSelectModal").then((m) => ({
    default: m.RecipientSelectModal,
  })),
);

export const IncomingLetterSelectModal = lazy(() =>
  import("./IncomingLetterSelectModal").then((m) => ({
    default: m.IncomingLetterSelectModal,
  })),
);

export const OriginalLetterModal = lazy(() =>
  import("./OriginalLetterModal").then((m) => ({
    default: m.OriginalLetterModal,
  })),
);

export const PreviewModal = lazy(() =>
  import("./PreviewModal").then((m) => ({ default: m.PreviewModal })),
);

export const ParagraphSettingsModal = lazy(() =>
  import("./createInternalCorrespondence/paragraphDialog/ParagraphSettingsModal").then(
    (m) => ({ default: m.ParagraphSettingsModal }),
  ),
);

// Берём файл напрямую, а не через index профиля: динамический импорт индекса
// потянул бы вместе с окном весь личный кабинет.
export const FilePreviewModal = lazy(() =>
  import("@features/Profile/ui/tabs/files/FilePreviewModal").then((m) => ({
    default: m.FilePreviewModal,
  })),
);
