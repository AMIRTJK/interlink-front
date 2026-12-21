import { useState } from "react";
import type { RegistryItem, RecipientOption } from "../../types";
import { RECIPIENT_OPTIONS } from "../../lib/constants";

// Состояние живёт у владельца панели, а не в блоке «Виза»: CollapsibleBlock
// размонтирует содержимое при сворачивании, и введённое бы терялось.
export const useDrawerVisaState = (item: RegistryItem) => {
  const [selectedExecutor, setSelectedExecutor] =
    useState<RecipientOption | null>(
      item.executor ? RECIPIENT_OPTIONS[0] : null,
    );
  const [taskTemplate, setTaskTemplate] = useState(
    "Ознакомиться и утвердить документ",
  );
  const [customTask, setCustomTask] = useState("");
  const [showTaskEditor, setShowTaskEditor] = useState(false);
  const [dueDate, setDueDate] = useState("15.02.2026");
  const [visaStatus, setVisaStatus] = useState("на рассмотрении");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [ecpApplied, setEcpApplied] = useState(false);
  const [ecpLoading, setEcpLoading] = useState(false);
  const [showOrgStructure, setShowOrgStructure] = useState(false);
  const [showDSStampAppendix, setShowDSStampAppendix] = useState(false);
  return {
    selectedExecutor,
    setSelectedExecutor,
    taskTemplate,
    setTaskTemplate,
    customTask,
    setCustomTask,
    showTaskEditor,
    setShowTaskEditor,
    dueDate,
    setDueDate,
    visaStatus,
    setVisaStatus,
    showStatusDropdown,
    setShowStatusDropdown,
    ecpApplied,
    setEcpApplied,
    ecpLoading,
    setEcpLoading,
    showOrgStructure,
    setShowOrgStructure,
    showDSStampAppendix,
    setShowDSStampAppendix,
  };
};

export type TDrawerVisaState = ReturnType<typeof useDrawerVisaState>;
