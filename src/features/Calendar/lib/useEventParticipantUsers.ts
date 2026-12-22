import { useMemo } from "react";
import { getInitials, tokenControl, useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IAdminUser, TListResponse } from "@entities/hr";
import type { IParticipantUser } from "../ui/EventParticipantsSelect";

interface IParticipantUserApi extends IAdminUser {
	name?: string;
	role?: string;
}

/**
 * Кандидаты в участники события: все пользователи, кроме текущего
 * и суперадминистратора, в формате для выбора участников.
 */
export const useEventParticipantUsers = () => {
	const userParams = useMemo(() => ({ per_page: 100 }), []);
	const cacheOptions = useMemo(
		() => ({
			staleTime: 5 * 60 * 1000,
			refetchOnWindowFocus: false,
		}),
		[],
	);

	const { data: usersData, isLoading: isFetchingUsers } = useGetQuery<
		{ per_page: number },
		TListResponse<IParticipantUserApi>
	>({
		url: ApiRoutes.GET_USERS,
		params: userParams,
		useToken: true,
		options: cacheOptions,
	});

	const usersList = useMemo<IParticipantUser[]>(() => {
		if (!usersData) return [];
		const items: IParticipantUserApi[] = Array.isArray(usersData?.data?.data)
			? usersData.data.data
			: Array.isArray(usersData?.data)
				? usersData.data
				: Array.isArray(usersData)
					? usersData
					: [];

		const currentUserId = tokenControl.getUserId();

		return items
			.filter((user) => {
				if (currentUserId && String(user.id) === String(currentUserId)) {
					return false;
				}
				if (user.position === "Super Administrator") {
					return false;
				}
				return true;
			})
			.map((user) => {
			const name = String(user.full_name || user.name || "Без имени");
			const rawPhoto =
				user.photo_path || user.photo_url || user.avatar || user.photo;
			return {
				id: user.id,
				name,
				role: String(
					user.position || user.role || user.organization?.short_name || "",
				),
				initials: getInitials(name, { fallback: "?" }),
				photo: rawPhoto,
			};
		});
	}, [usersData]);

	return { usersList, isFetchingUsers };
};
