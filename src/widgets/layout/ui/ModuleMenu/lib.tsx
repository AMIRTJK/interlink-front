import { AppRoutes } from "@shared/config";
import type { MenuProps } from "antd";
import ProfileIcon from "../../../../assets/icons/profile-icon.svg";
import OrganizationIcon from "../../../../assets/icons/organization-icon.svg";
import CorrespondenceIcon from "../../../../assets/icons/correspondence-icon.svg";
import ApplicationsIcon from "../../../../assets/icons/applications-icon.svg";
import {
	FileTextOutlined,
	GlobalOutlined,
	MessageOutlined,
	SafetyCertificateOutlined,
} from "@ant-design/icons";

export type MenuItem = Required<MenuProps>["items"][number] & {
	requiredRole?: string[];
};

export const getModuleItems = (
	variant: "horizontal" | "compact" | "modern" | "full" | "ios" | "header",
): MenuItem[] => [
	{
		key: AppRoutes.PROFILE,
		label: "Личный кабинет",
		icon:
			variant === "horizontal" || variant === "full" || variant === "ios" ? (
				<img src={ProfileIcon} alt="" />
			) : null,
	},
	{
		key: AppRoutes.CORRESPONDENCE,
		label: "Корреспонденция",
		requiredRole: ["correspondence.view"],
		icon:
			variant === "horizontal" || variant === "full" || variant === "ios" ? (
				<img src={CorrespondenceIcon} alt="" />
			) : null,
	},
	// HR module
	{
		key: AppRoutes.HR,
		label: "Человеческий ресурс",
		icon:
			variant === "horizontal" || variant === "full" || variant === "ios" ? (
				<img src={OrganizationIcon} alt="" />
			) : null,
		...((variant === "compact" ||
			variant === "modern" ||
			variant === "ios") && {
			children: [
				{
					key: AppRoutes.HR_EMPLOYEES,
					label: "Сотрудники",
					icon:
						variant === "modern" || variant === "ios" ? (
							<FileTextOutlined />
						) : null,
				},
				{
					key: AppRoutes.HR_ACCESS,
					label: "Доступ",
					icon:
						variant === "modern" || variant === "ios" ? (
							<GlobalOutlined />
						) : null,
				},
				{
					key: AppRoutes.HR_ORDERS,
					label: "Приказы",
				},
				{
					key: AppRoutes.HR_TIMESHEET,
					label: "Табель",
				},
				{
					key: AppRoutes.HR_STAFFING,
					label: "Штатное расписание",
				},
			],
		}),
	},
	{
		key: AppRoutes.TASKS,
		label: "Задачи",
		icon:
			variant === "horizontal" || variant === "full" || variant === "ios" ? (
				<img src={ApplicationsIcon} alt="" />
			) : null,
	},
	// Чат — полноценный раздел системы; быстрый доступ поверх любого модуля
	// даёт плавающая кнопка (ChatFloatingButton), она навигацию не меняет.
	{
		key: AppRoutes.CHAT,
		label: "Чат",
		icon:
			variant === "horizontal" || variant === "full" || variant === "ios" ? (
				<MessageOutlined />
			) : null,
	},
	// Administration module (подмодули «Пользователи» и «Роли и доступы»
	// имеют собственный верхний таб-бар, поэтому children здесь не задаём)
	{
		key: AppRoutes.ADMINISTRATION,
		label: "Администрирование",
		icon:
			variant === "horizontal" || variant === "full" || variant === "ios" ? (
				<SafetyCertificateOutlined />
			) : null,
	},
];
