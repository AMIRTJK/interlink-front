import type { ComponentProps } from "react";

import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

import { MaterialsPanels } from "./MaterialsPanels";
import { WorkflowPanels } from "./WorkflowPanels";

type TProps = ComponentProps<typeof WorkflowPanels> &
  ComponentProps<typeof MaterialsPanels> &
  Pick<TComposeVm, "panelsGroupRef">;

/**
 * Группа боковых панелей у холста. Обёртка смещается хуком
 * usePanelsGroupScrollFollow, чтобы вкладки оставались в поле зрения.
 */
export const DocumentSidePanels = (props: TProps) => {
  const { panelsGroupRef } = props;

  return (
    <div
      ref={panelsGroupRef}
      className="font-sans!"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 0,
        zIndex: 500,
        willChange: "transform",

      }}
    >
      <WorkflowPanels {...props} />
      <MaterialsPanels {...props} />

    </div>
  );
};
