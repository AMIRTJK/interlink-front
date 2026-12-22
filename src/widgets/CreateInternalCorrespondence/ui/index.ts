// Окна редактора отсюда не экспортируем: страница грузит модуль целиком через
// import(), и статический экспорт вернул бы ленивые окна в основной чанк.
export { FilePreviewModal } from "./lazyModals";
export { MountOnOpen } from "./MountOnOpen";
export { DSStampPreview } from "./DSStampPreview";
export { RelatedDocsBlock, RelatedDocsAccordion } from "./RelatedDocsBlock";
export { CreateInternalCorrespondence } from "./CreateInternalCorrespondence";

export type {
  Status,
  LetterType,
  ImportanceLevel,
  PageOrientation,
  RegistryItem,
  RecipientOption,
  AttachedFile,
  Approver,
  FinalSigner,
  OrgStructureNode,
} from "../types";
