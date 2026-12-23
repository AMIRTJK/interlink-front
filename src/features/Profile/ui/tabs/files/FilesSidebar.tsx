import { useRef } from "react";
import {
	Upload,
	FolderOpen,
	Users,
	Star,
	Trash2,
	BarChart3,
	Sparkles,
	Loader2,
} from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import type { TFilesViewContext } from "./filesTabModel";

interface IProps {
	viewContext: TFilesViewContext;
	onViewContextChange: (ctx: TFilesViewContext) => void;
	onUpload: (files: File[]) => void;
	isUploading: boolean;
	personalCount: number;
	sharedCount: number;
	favoritesCount: number;
	unreadSharedCount?: number;
}

interface INavItem {
	key: TFilesViewContext;
	label: string;
	icon: typeof FolderOpen;
	count?: number;
	hasDot?: boolean;
}

export const FilesSidebar = ({
	viewContext,
	onViewContextChange,
	onUpload,
	isUploading,
	personalCount,
	sharedCount,
	favoritesCount,
	unreadSharedCount = 0,
}: IProps) => {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const navItems: INavItem[] = [
		{
			key: "personal",
			label: "Мои файлы",
			icon: FolderOpen,
			count: personalCount > 0 ? personalCount : undefined,
		},
		{
			key: "shared",
			label: "Доступные мне",
			icon: Users,
			count: sharedCount > 0 ? sharedCount : undefined,
			hasDot: unreadSharedCount > 0,
		},
		{
			key: "favorites",
			label: "Избранные",
			icon: Star,
			count: favoritesCount > 0 ? favoritesCount : undefined,
		},
		{ key: "trash", label: "Корзина", icon: Trash2 },
		{ key: "analytics", label: "Аналитика", icon: BarChart3 },
		{ key: "ai", label: "AI Ассистент", icon: Sparkles },
	];

	return (
		<aside className="files-sidebar shrink-0 w-full lg:w-[236px] xl:w-[273px] px-3.5 xl:pl-[18px] xl:pr-[42px] py-5 lg:pt-[54px] lg:pb-8 flex flex-col gap-5 lg:gap-10 text-white">
			<input
				type="file"
				multiple
				ref={fileInputRef}
				onChange={(e) => {
					const files = Array.from(e.target.files ?? []);
					e.target.value = "";
					if (files.length > 0) onUpload(files);
				}}
				className="hidden!"
			/>

			<button
				type="button"
				onClick={() => fileInputRef.current?.click()}
				disabled={isUploading}
				aria-busy={isUploading}
				className={`w-full h-11 px-4 rounded-full border-0 outline-none focus:outline-none focus-visible:outline-none bg-white text-[#3B5298] dark:text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all ${
					isUploading
						? "opacity-75 cursor-not-allowed"
						: "cursor-pointer hover:bg-th-accent-50 hover:shadow-md active:scale-[0.99]"
				}`}
			>
				{isUploading ? (
					<Loader2 size={16} className="animate-spin" />
				) : (
					<Upload size={16} />
				)}
				<span>Загрузить файлы</span>
			</button>

			<nav
				aria-label="Разделы файлов"
				className="flex flex-wrap lg:flex-col lg:flex-nowrap gap-1"
			>
				{navItems.map((item) => {
					const Icon = item.icon;
					const isActive = viewContext === item.key;

					return (
						<button
							key={item.key}
							type="button"
							onClick={() => onViewContextChange(item.key)}
							className={`group lg:w-full overflow-hidden flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-0 outline-none focus:outline-none focus-visible:outline-none text-sm font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
								isActive
									? "bg-[#34478f] dark:bg-black/30 text-white"
									: "text-white/80 hover:text-white hover:bg-white/10"
							}`}
						>
							<Icon
								size={17}
								className={`shrink-0 ${
									isActive
										? "text-white"
										: "text-white/75 group-hover:text-white"
								}`}
							/>
							<span className="flex-1 min-w-0 truncate text-left">
								{item.label}
							</span>
							<If is={Boolean(item.hasDot)}>
								<Tooltip title="Новые доступные файлы">
									<span className="w-2 h-2 rounded-full bg-rose-400 shrink-0" />
								</Tooltip>
							</If>
							<If is={item.count !== undefined}>
								<span
									className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full leading-none ${
										isActive
											? "bg-white/25 text-white"
											: "bg-white/12 text-white/80"
									}`}
								>
									{item.count}
								</span>
							</If>
						</button>
					);
				})}
			</nav>
		</aside>
	);
};
