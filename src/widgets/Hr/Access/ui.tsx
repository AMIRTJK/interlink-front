import { motion, AnimatePresence } from "framer-motion";
import {
	CreateOrganization,
	CreateDepartment,
	SetUserRole,
} from "@features/Hr";
import { pickUrlOption, useUrlState } from "@shared/lib";

const ACCESS_TABS = ["orgs", "deps", "assign"] as const;
const URL_DEFAULTS = { tab: "orgs" };

// Подмодули «Пользователи» и «Роли и доступы» вынесены в раздел
// «Администрирование» (src/widgets/Administration). Здесь остаются только
// организации, отделы и назначение ролей.
export const AccessWidget = () => {
	const [urlState, setUrlState] = useUrlState(URL_DEFAULTS);
	const activeTab = pickUrlOption(urlState.tab, ACCESS_TABS, "orgs");

	const tabs = [
		{ id: "orgs", label: "Организации", content: <CreateOrganization /> },
		{ id: "deps", label: "Отделы", content: <CreateDepartment /> },
		{ id: "assign", label: "Назначить роль", content: <SetUserRole /> },
	] as const;

	const activeContent = tabs.find((t) => t.id === activeTab)?.content;

	return (
		<div className="space-y-6">
			<div className="ui-glass-soft bg-slate-100/50 p-1 rounded-2xl border border-slate-200/50 inline-flex items-center gap-1 relative z-1 dark:bg-th-high/50 dark:border-th-high/50">
				{tabs.map((tab) => {
					const isActive = activeTab === tab.id;
					return (
						<button
							key={tab.id}
							onClick={() => setUrlState({ tab: tab.id })}
							className={`relative px-4 py-2 text-xs font-bold rounded-xl transition-colors duration-200 cursor-pointer outline-none! focus:outline-none! border border-transparent select-none ${
								isActive ? "text-th-accent-600" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
							}`}
						>
							{isActive && (
								<motion.div
									layoutId="activeTabPill"
									className="absolute inset-0 bg-white rounded-xl shadow-sm border border-slate-100/80 -z-10 dark:bg-th-raised dark:border-th-high/80"
									transition={{ type: "spring", stiffness: 380, damping: 30 }}
								/>
							)}
							<span className="relative z-10">{tab.label}</span>
						</button>
					);
				})}
			</div>

			<div className="pt-2 relative">
				<AnimatePresence mode="popLayout">
					<motion.div
						key={activeTab}
						initial={{ opacity: 0, y: 4 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -4 }}
						transition={{ duration: 0.15, ease: "easeOut" }}
					>
						{activeContent}
					</motion.div>
				</AnimatePresence>
			</div>
		</div>
	);
};
