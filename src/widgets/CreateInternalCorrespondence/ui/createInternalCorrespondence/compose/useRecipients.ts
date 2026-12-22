import { useState } from "react";

import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";

import type { RecipientOption } from "../../../types";

interface IRecipientsResponse {
  data?: {
    data?: {
      id: number | string;
      full_name?: string | null;
      position?: string | null;
      department?: string | null;
    }[];
  };
}

/** Получатели «Кому»/«Копия», поиск сотрудников и модалка выбора из реестра. */
export const useRecipients = () => {
  const [to, setTo] = useState<RecipientOption[]>([]);
  const [cc, setCc] = useState<RecipientOption[]>([]);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [showCcDropdown, setShowCcDropdown] = useState(false);
  const [toSearch, setToSearch] = useState("");
  const [ccSearch, setCcSearch] = useState("");
  const [showCcField, setShowCcField] = useState(false);
  const [showRecipientModal, setShowRecipientModal] = useState(false);

  const [searchParams, setSearchParams] = useState({ query: "" });
  const handleOpenRecipientModal = () => {
    setSearchParams({ query: "" });
    setShowRecipientModal(true);
  };

  const { data: usersData, isLoading: loadingUsers } = useGetQuery<
    { query: string },
    IRecipientsResponse
  >({
    url: ApiRoutes.GET_INTERNAL_RECIPIENTS_USERS,
    useToken: true,
    params: searchParams,
    options: { keepPreviousData: true },
  });

  const availableUsers: RecipientOption[] =
    usersData?.data?.data?.map((u) => {
      const fullName = u.full_name || "";
      return {
        id: String(u.id),
        name: fullName,
        org: u.position || u.department || "Сотрудник",
        initials: fullName
          .split(" ")
          .map((n: string) => n[0])
          .join(""),
        color: "bg-blue-100 text-blue-700 dark:bg-blue-900/35 dark:text-blue-400",
      };
    }) || [];

  return {
    to,
    setTo,
    cc,
    setCc,
    showToDropdown,
    setShowToDropdown,
    showCcDropdown,
    setShowCcDropdown,
    toSearch,
    setToSearch,
    ccSearch,
    setCcSearch,
    showCcField,
    setShowCcField,
    showRecipientModal,
    setShowRecipientModal,
    setSearchParams,
    handleOpenRecipientModal,
    loadingUsers,
    availableUsers,
  };
};

export type TRecipients = ReturnType<typeof useRecipients>;
