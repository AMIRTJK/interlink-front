import {
	INTERNAL_OUTGOING_UNREAD_SOURCES,
	INTERNAL_DRAFTS_UNREAD_SOURCES,
	type IUnreadSource,
} from "@entities/correspondence";

export interface NewRegistryProps {
	type: string;
	createButtonText?: string;
	url?: string;
	extraParams?: Record<string, unknown>;
}

export const REGISTRY_STATUS_MAP: Record<
	"incoming" | "outgoing" | "default",
	string[]
> = {
	incoming: [],
	outgoing: ["to_approve", "approved", "to_sign", "signed", "sent", "canceled"],
	default: ["draft", "in-progress", "completed"],
};

// Реестры, где вкладки считают непрочитанные письма, как и сайдбар.
export const UNREAD_TAB_SOURCES: Record<string, IUnreadSource[]> = {
	"internal-outgoing": INTERNAL_OUTGOING_UNREAD_SOURCES,
	"internal-drafts": INTERNAL_DRAFTS_UNREAD_SOURCES,
};

export const NO_UNREAD_SOURCES: IUnreadSource[] = [];
