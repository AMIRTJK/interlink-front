import { useNavigate, useLocation } from "react-router-dom";
import { getRegistryShowRoute } from "./registryShowRoute";

/** Переходы из реестра: открыть письмо, открыть его версию, создать новое. */
export const useRegistryNavigation = (type: string) => {
	const navigate = useNavigate();
	const location = useLocation();

	const showRoute = getRegistryShowRoute(type);

	const handleCardClick = (id: string | number) => {
		navigate(showRoute.replace(":id", String(id)), {
			state: {
				fromRegistry: `${location.pathname}${location.search}`,
				lastOpenedId: String(id),
			},
		});
	};

	const handleVersionClick = (id: number, versionId?: number, versionNum?: string) => {
		navigate(showRoute.replace(":id", String(id)), {
			state: {
				fromRegistry: `${location.pathname}${location.search}`,
				lastOpenedId: String(id),
				openVersions: true,
				targetVersionId: versionId,
				targetVersionNum: versionNum,
			},
		});
	};

	const handleCreate = () => {
		navigate(`${location.pathname}/create`, {
			state: { fromRegistry: `${location.pathname}${location.search}` },
		});
	};

	return { handleCardClick, handleVersionClick, handleCreate };
};
