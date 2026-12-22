import { lazy } from "react";

// Окна чата, код которых грузится при первом открытии (см. ChatOverlays).

export const StoryViewer = lazy(() =>
  import("./components/StoryViewer").then((m) => ({ default: m.StoryViewer })),
);
export const IncomingCallScreen = lazy(() =>
  import("./components/IncomingCallScreen").then((m) => ({
    default: m.IncomingCallScreen,
  })),
);
export const CallOverlayModal = lazy(() =>
  import("./components/CallOverlayModal").then((m) => ({
    default: m.CallOverlayModal,
  })),
);
export const ComposeModal = lazy(() =>
  import("./components/ComposeModal").then((m) => ({ default: m.ComposeModal })),
);
export const CreateGroupModal = lazy(() =>
  import("./components/CreateGroupModal").then((m) => ({
    default: m.CreateGroupModal,
  })),
);
export const ForwardModal = lazy(() =>
  import("./components/ForwardModal").then((m) => ({ default: m.ForwardModal })),
);
export const DeleteConfirmModal = lazy(() =>
  import("./components/DeleteConfirmModal").then((m) => ({
    default: m.DeleteConfirmModal,
  })),
);
export const TopicMoveModal = lazy(() =>
  import("./components/topics/TopicMoveModal").then((m) => ({
    default: m.TopicMoveModal,
  })),
);
export const DeleteConversationModal = lazy(() =>
  import("./components/DeleteConversationModal").then((m) => ({
    default: m.DeleteConversationModal,
  })),
);
