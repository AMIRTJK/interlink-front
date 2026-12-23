import { Edit2, Trash2, Share2, Folder } from "lucide-react";
import { If } from "@shared/ui";

export interface ICategoryItem {
	id: number | "all";
	name: string;
	icon: string;
	count?: number;
}

interface IProps {
	categories: ICategoryItem[];
	activeCategory: number | "all";
	onCategorySelect: (id: number | "all") => void;
	onRenameCategory?: (cat: ICategoryItem) => void;
	onDeleteCategory?: (id: number) => void;
	onShareCategory?: (cat: ICategoryItem) => void;
}

export const CategoryFilters = ({
	categories,
	activeCategory,
	onCategorySelect,
	onRenameCategory,
	onDeleteCategory,
	onShareCategory,
}: IProps) => {
	return (
		<div className="flex flex-wrap items-center gap-2">
			{categories.map((cat) => {
				const isActive = activeCategory === cat.id;
				return (
					<button
						key={cat.id}
						type="button"
						onClick={() => onCategorySelect(cat.id)}
						className={`flex items-center gap-2 h-12 px-4 rounded-xl text-sm font-semibold text-[#2c3e65] transition-colors cursor-pointer ${
							isActive
								? "bg-th-accent-100 dark:bg-th-accent-900/40 dark:text-th-accent-200"
								: "dark:text-zinc-300 hover:bg-th-accent-50 dark:hover:bg-th-raised/60"
						}`}
					>
						<Folder
							size={14}
							className={
								isActive
									? "text-amber-500 fill-amber-400/70 shrink-0"
									: "text-amber-500/80 fill-amber-300/40 shrink-0"
							}
						/>
						<span>{cat.name}</span>
						<If is={cat.count !== undefined}>
							<span
								className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
									isActive
										? "bg-white/70 dark:bg-th-accent-800/50 text-th-accent-800 dark:text-th-accent-200"
										: "bg-slate-100 dark:bg-th-high text-slate-500 dark:text-zinc-400"
								}`}
							>
								{cat.count}
							</span>
						</If>
						<If
							is={Boolean(
								isActive &&
									cat.id !== "all" &&
									onRenameCategory &&
									onDeleteCategory,
							)}
						>
							<div className="flex items-center gap-0.5 ml-1">
								<span
									role="button"
									tabIndex={0}
									aria-label="Редактировать"
									onClick={(e) => {
										e.stopPropagation();
										onRenameCategory?.(cat);
									}}
									onKeyDown={(e) => {
										if (e.key === "Enter" || e.key === " ") {
											e.stopPropagation();
											e.preventDefault();
											onRenameCategory?.(cat);
										}
									}}
									className="p-1 rounded-md text-slate-500 hover:text-amber-600 hover:bg-white/80 dark:hover:bg-th-high active:scale-95 transition-all cursor-pointer flex items-center justify-center"
								>
									<Edit2 size={12} />
								</span>

								<If is={Boolean(onShareCategory)}>
									<span
										role="button"
										tabIndex={0}
										aria-label="Поделиться"
										onClick={(e) => {
											e.stopPropagation();
											onShareCategory?.(cat);
										}}
										onKeyDown={(e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.stopPropagation();
												e.preventDefault();
												onShareCategory?.(cat);
											}
										}}
										className="p-1 rounded-md text-slate-500 hover:text-sky-600 hover:bg-white/80 dark:hover:bg-th-high active:scale-95 transition-all cursor-pointer flex items-center justify-center"
									>
										<Share2 size={12} />
									</span>
								</If>

								<span
									role="button"
									tabIndex={0}
									aria-label="Удалить"
									onClick={(e) => {
										e.stopPropagation();
										onDeleteCategory?.(Number(cat.id));
									}}
									onKeyDown={(e) => {
										if (e.key === "Enter" || e.key === " ") {
											e.stopPropagation();
											e.preventDefault();
											onDeleteCategory?.(Number(cat.id));
										}
									}}
									className="p-1 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
								>
									<Trash2 size={12} />
								</span>
							</div>
						</If>
					</button>
				);
			})}
		</div>
	);
};
