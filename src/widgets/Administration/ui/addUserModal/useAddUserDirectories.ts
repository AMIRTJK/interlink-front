import * as React from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { unwrapList } from "../../lib/adapters";

/** Справочники отделов и организаций для формы добавления пользователя. */
export function useAddUserDirectories() {
  const { data: deptsData } = useGetQuery({
    url: ApiRoutes.GET_DEPARTMENTS,
    useToken: true,
    options: { refetchOnWindowFocus: false, staleTime: 30 * 60 * 1000 },
  });
  const { data: orgsData } = useGetQuery({
    url: ApiRoutes.GET_ORGANIZATIONS,
    useToken: true,
    options: { refetchOnWindowFocus: false, staleTime: 30 * 60 * 1000 },
  });
  const departments = React.useMemo(
    () => unwrapList<{ id: number; name: string }>(deptsData),
    [deptsData],
  );
  const organizations = React.useMemo(
    () => unwrapList<{ id: number; name: string }>(orgsData),
    [orgsData],
  );
  return { departments, organizations };
}
