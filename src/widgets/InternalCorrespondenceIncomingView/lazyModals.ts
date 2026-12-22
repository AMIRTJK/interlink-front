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
