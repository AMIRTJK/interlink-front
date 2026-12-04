import React, { useMemo, useEffect, useState } from "react";
import { Modal, Form, ConfigProvider } from "antd";
import { Loader2 } from "lucide-react";
import { tokenControl, useGetQuery, useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { THEMES } from "@widgets/layout/ui/designSettings";
import { EventFormFields } from "./ui/EventFormFields";
import type { IParticipantUser } from "./ui/EventParticipantsSelect";
import dayjs, { Dayjs } from "dayjs";
import "./create-event-modal.css";
import { THEME_EVENT_COLOR } from "./eventColors";

interface IProps {
	isOpen: boolean;
	onClose: () => void;
	selectedDateTime?: { date: Dayjs; time: Dayjs } | null;
	onSuccess: () => void;
	mode?: "create" | "edit";
	eventId?: string;
}

export const CreateTaskModal = ({
	isOpen,
	onClose,
	selectedDateTime,
	onSuccess,
	mode = "create",
	eventId,
}: IProps) => {
	const [form] = Form.useForm();
	const activeColor = Form.useWatch("color", form);
	const [themeKey, setThemeKey] = useState(
		() => localStorage.getItem("currentTheme") || "emerald",
	);
	const activeTheme = THEMES[themeKey] || THEMES.emerald;

	useEffect(() => {
		const onStorage = (e: StorageEvent) => {
			if (e.key === "currentTheme" && e.newValue) {
				setThemeKey(e.newValue);
			}
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);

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

	const { mutate: addEventMutate, isLoading: isSubmitting } = useMutationQuery({
		method: mode === "edit" ? "PUT" : "POST",
		url:
			mode === "edit" && eventId
				? `${ApiRoutes.UPDATE_EVENT}/${eventId}`
				: ApiRoutes.ADD_EVENT,
		messages: {
			success: mode === "edit" ? "Событие обновлено!" : "Событие добавлено!",
			error:
				mode === "edit"
					? "Ошибка при обновлении события"
					: "Ошибка при добавлении события",
			invalidate: [ApiRoutes.GET_EVENTS, ApiRoutes.PERSONAL_ANALYTICS],
			onSuccessCb: () => {
				onSuccess();
			},
		},
	});

	const onFinish = (values: any) => {
		if (isSubmitting) return;
		const dateStr = values.date?.format("YYYY-MM-DD");
		const timeStr = values.time?.format("HH:mm");
		const startDateTime = dayjs(`${dateStr} ${timeStr}`);

		let endDateTime;
		if (values.endTime) {
			const endTimeStr = values.endTime.format("HH:mm");
			endDateTime = dayjs(`${dateStr} ${endTimeStr}`);
			if (
				endDateTime.isBefore(startDateTime) ||
				endDateTime.isSame(startDateTime)
			) {
				endDateTime = endDateTime.add(1, "day");
			}
		} else {
			endDateTime = startDateTime.add(1, "hour");
		}

		addEventMutate({
			title: values.title,
			description: values.description || "",
			start_at: startDateTime.format("YYYY-MM-DD HH:mm"),
			end_at: endDateTime.format("YYYY-MM-DD HH:mm"),
			color: String(values.color),
			status: "pending",
			participants: values.assignees || [],
		});
	};

	const isEdit = mode === "edit";
	const submitLabel = isSubmitting
		? (isEdit ? "Сохранение..." : "Создание...")
		: (isEdit ? "Сохранить" : "Создать");

	const combinedInitialValues = useMemo(() => {
		if (selectedDateTime) {
			return {
				date: selectedDateTime.date,
				time: selectedDateTime.time,
				endTime: selectedDateTime.time.add(1, "hour"),
				color: THEME_EVENT_COLOR,
			};
		}
		return { color: THEME_EVENT_COLOR };
	}, [selectedDateTime]);

	useEffect(() => {
		if (isOpen) {
			form.setFieldsValue(combinedInitialValues);
		} else {
			form.resetFields();
		}
	}, [combinedInitialValues, isOpen, form]);

	return (
		<ConfigProvider
			theme={{
				components: {
					Modal: {
						paddingMD: 0,
						paddingContentHorizontalLG: 0,
					},
				},
			}}
		>
			<Modal
				open={isOpen}
				onCancel={onClose}
				footer={null}
				width={480}
				centered
				closable={false}
				className="create-event-modal"
				style={{ borderRadius: 20 }}
				styles={{ body: { padding: 0 } }}
				transitionName=""
				maskTransitionName=""
			>
				<div
					className={`bg-linear-to-r! ${activeTheme.gradient} rounded-t-[20px]! px-6! py-4! flex! items-center! justify-between!`}
				>
					<h3 className="text-white! font-bold! text-base! m-0!">
						{mode === "edit" ? "Редактирование события" : "Новое событие"}
					</h3>
					<button
						onClick={onClose}
						className="text-white/80! hover:text-white! text-base! cursor-pointer! border-none! bg-transparent! flex! items-center! justify-center! transition-colors! leading-none! p-0!"
					>
						✕
					</button>
				</div>

				<Form
					form={form}
					layout="vertical"
					onFinish={onFinish}
					className="px-5! pt-4! pb-2!"
					requiredMark={false}
				>
					<EventFormFields
						form={form}
						activeColor={activeColor}
						isFetchingUsers={!!isFetchingUsers}
						users={usersList}
					/>

					<div className="border-t! border-zinc-100! dark:border-th-high/50! mt-2! pt-3! pb-2! flex! items-center! justify-end! gap-3!">
						<button
							type="button"
							onClick={onClose}
							disabled={isSubmitting}
							className="text-zinc-500! hover:text-zinc-800! dark:text-slate-400! dark:hover:text-slate-200! font-medium! text-sm! cursor-pointer! disabled:opacity-50! disabled:cursor-not-allowed! border-none! bg-transparent! transition-colors! px-4! py-2!"
						>
							Отмена
						</button>
						<button
							type="submit"
							disabled={isSubmitting}
							className={`bg-linear-to-r! ${activeTheme.gradient} text-white! font-bold! text-sm! px-7! py-2! rounded-full! cursor-pointer! disabled:opacity-70! disabled:cursor-not-allowed! shadow-md! border-none! hover:opacity-90! transition-opacity! inline-flex! items-center! justify-center! gap-2!`}
						>
							{isSubmitting && <Loader2 size={15} className="animate-spin!" />}
							<span>{submitLabel}</span>
						</button>
					</div>
				</Form>
			</Modal>
		</ConfigProvider>
	);
};
