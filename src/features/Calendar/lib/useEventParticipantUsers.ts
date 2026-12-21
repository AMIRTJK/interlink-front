import { useMemo } from "react";
import { tokenControl, useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IParticipantUser } from "../ui/EventParticipantsSelect";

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

	const { data: usersData, isLoading: isFetchingUsers } = useGetQuery<any>({
		url: ApiRoutes.GET_USERS,
		params: userParams,
		useToken: true,
		options: cacheOptions,
	});

	const usersList = useMemo<IParticipantUser[]>(() => {
		if (!usersData) return [];
		const items = Array.isArray(usersData?.data?.data)
			? usersData.data.data
			: Array.isArray(usersData?.data)
				? usersData.data
				: Array.isArray(usersData)
					? usersData
					: [];

		const currentUserId = tokenControl.getUserId();

		return items
			.filter((user: any) => {
				if (currentUserId && String(user.id) === String(currentUserId)) {
					return false;
				}
				if (user.position === "Super Administrator") {
					return false;
				}
				return true;
			})
			.map((user: any) => {
			const name = String(user.full_name || user.name || "Без имени");
			const rawPhoto =
				user.photo_path || user.photo_url || user.avatar || user.photo;
			return {
				id: user.id,
				name,
				role: String(
					user.position || user.role || user.organization?.short_name || "",
				),
				initials: (
					name
						.split(/\s+/)
						.filter(Boolean)
						.map((p: string) => p[0])
						.slice(0, 2)
						.join("") || "?"
				).toUpperCase(),
				photo: rawPhoto,
			};
		});
	}, [usersData]);

	return { usersList, isFetchingUsers };
};
