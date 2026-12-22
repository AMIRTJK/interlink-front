import type { ICorrespondenceDetails } from "@entities/correspondence";
import { PageScrollRail } from "@shared/ui";

import { useCreateInternalCorrespondence } from "./createInternalCorrespondence/compose/useCreateInternalCorrespondence";
import { ComposeDetailsForm } from "./createInternalCorrespondence/screen/ComposeDetailsForm";
import { ComposeHeader } from "./createInternalCorrespondence/screen/ComposeHeader";
import { ComposeModals } from "./createInternalCorrespondence/screen/ComposeModals";
import { ComposeOverlays } from "./createInternalCorrespondence/screen/ComposeOverlays";
import { ComposeTopBar } from "./createInternalCorrespondence/screen/ComposeTopBar";
import { EditorCanvasArea } from "./createInternalCorrespondence/screen/EditorCanvasArea";
import { EditorStickyHeader } from "./createInternalCorrespondence/screen/EditorStickyHeader";
import { SentScreen } from "./createInternalCorrespondence/screen/SentScreen";

export const CreateInternalCorrespondence = ({
  id,
  onBack = () => {},
  initialData,
}: {
  id?: string | number;
  onBack?: () => void;
  initialData?: ICorrespondenceDetails;
}) => {
  const vm = useCreateInternalCorrespondence({ id, initialData });
  const { sent, rootScrollRef } = vm;

  if (sent) {
    return <SentScreen onBack={onBack} />;
  }

  return (
    <div
      ref={rootScrollRef}
      className="ui-scroll-rail-host flex-1 overflow-y-auto bg-[#F8FAFC] dark:bg-th-base h-screen w-full flex flex-col"
    >
      <PageScrollRail scrollerRef={rootScrollRef} />
      <ComposeOverlays {...vm} />

      <ComposeHeader />

      <div className="w-full py-6 px-6">
        <ComposeTopBar {...vm} onBack={onBack} />

        <div className="w-full">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-visible dark:bg-th-raised dark:border-th-high">
              <ComposeDetailsForm {...vm} />

              {/* Липкая шапка редактора: тулбар форматирования, панель разделов
                  и пагинация входящего письма прилипают к верху экрана при
                  прокрутке — форматирование и разделы всегда под рукой. Общий
                  sticky-контейнер, чтобы полосы не накладывались друг на друга. */}
              <EditorStickyHeader {...vm} />

              <EditorCanvasArea {...vm} />
            </div>
          </div>

      </div>
      
      <ComposeModals {...vm} />
    </div>
  );
};
