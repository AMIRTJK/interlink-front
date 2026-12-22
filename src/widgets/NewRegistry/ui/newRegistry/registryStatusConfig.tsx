import {
	Handshake,
	CheckCheck,
	XCircle,
	Signature,
	Send,
	Clock,
	FileEdit,
	LoaderCircle,
} from "lucide-react";
import { ApiRoutes } from "@shared/api";
import { REJECTION_TYPE_ALL } from "../../model";
import type { IRegistryStatusConfig } from "../registryLayout/registryLayoutModel";
import { FileSignatureIcon } from "./FileSignatureIcon";

export const STATUS_CONFIG: Record<string, IRegistryStatusConfig> = {
	draft: {
		label: "Черновик",
		icon: <Clock size={14} />,
		gradient: "from-blue-500 to-blue-600",
	},
	analysis: {
		label: "Анализ",
		icon: <FileEdit size={14} />,
		gradient: "from-blue-500 to-blue-600",
	},
	no_assignment: {
		label: "Без поручения",
		icon: <Clock size={14} />,
		gradient: "from-blue-500 to-blue-600",
	},
	submitted: {
		label: "На проверке",
		icon: <FileEdit size={14} />,
		gradient: "from-purple-500 to-purple-600",
	},
	returned: {
		label: "На доработке",
		icon: <XCircle size={14} />,
		gradient: "from-rose-500 to-rose-600",
	},

	["in-progress"]: {
		label: "В процессе исполнения",
		icon: <Clock size={14} />,
		gradient: "from-amber-500 to-amber-600",
	},
	to_approve: {
		label: "На согласование",
		icon: <LoaderCircle size={14} />,
		gradient: "from-orange-500 to-orange-600",
		apiUrl: ApiRoutes.GET_INTERNAL_TO_APPROVE,
		paramKey: "type",
		omitStatus: true,
	},
	approved: {
		label: "Согласован",
		icon: <Handshake size={14} />,
		gradient: "from-blue-500 to-blue-600",
		apiUrl: ApiRoutes.GET_INTERNAL_PROCESSED,
		paramKey: "type",
		omitStatus: true,
	},
	to_sign: {
		label: "На подпись",
		icon: <FileSignatureIcon size={14} />,
		gradient: "from-yellow-400 to-yellow-500",
		apiUrl: ApiRoutes.GET_INTERNAL_TO_SIGN,
		paramKey: "type",
		omitStatus: true,
	},
	signed: {
		label: "Подписан",
		icon: <Signature size={14} />,
		gradient: "from-purple-500 to-purple-600",
		apiUrl: ApiRoutes.GET_INTERNAL_PROCESSED,
		paramKey: "type",
		omitStatus: true,
	},
	sent: {
		label: "Отправлено",
		icon: <Send size={14} />,
		gradient: "from-green-500 to-green-600",
		apiUrl: ApiRoutes.GET_INTERNAL_OUTGOING,
	},
	completed: {
		label: "Завершено",
		icon: <CheckCheck size={14} />,
		gradient: "from-green-500 to-green-600",
	},
	canceled: {
		label: "Отменено",
		icon: <XCircle size={14} />,
		gradient: "from-rose-500 to-rose-600",
		apiUrl: ApiRoutes.GET_INTERNAL_REJECTED,
		// Тип отклонения бэкенд ждёт в параметре type; значение приходит из
		// фильтра реестра, по умолчанию — все отклонения.
		apiParams: { type: REJECTION_TYPE_ALL },
		omitStatus: true,
	},
	default: {
		label: "Документ",
		icon: <FileEdit size={14} />,
		gradient: "from-gray-500 to-th-higher",
	},
};
