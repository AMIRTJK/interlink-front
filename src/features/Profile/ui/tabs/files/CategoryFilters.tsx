import { Plus, Edit2, Trash2, Share2, Folder } from "lucide-react";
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
	onAddCategoryClick?: () => void;
	onRenameCategory?: (cat: ICategoryItem) => void;
	onDeleteCategory?: (id: number) => void;
	onShareCategory?: (cat: ICategoryItem) => void;
}

export const CategoryFilters = ({
	categories,
	activeCategory,
	onCategorySelect,
	onAddCategoryClick,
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
						className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
							isActive
								? "bg-blue-50 dark:bg-th-accent-900/40 border-blue-200 dark:border-th-accent-700/60 text-blue-900 dark:text-th-accent-200 shadow-xs"
								: "bg-white/80 dark:bg-th-raised/80 border-slate-200/80 dark:border-th-high/50 text-slate-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-th-high"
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
										? "bg-blue-100 dark:bg-th-accent-800/50 text-blue-800 dark:text-th-accent-200"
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
							<div className="flex items-center gap-0.5 ml-1 pl-1.5 border-l border-blue-200 dark:border-th-accent-700/60">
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

			<If is={Boolean(onAddCategoryClick)}>
				<button
					type="button"
					onClick={onAddCategoryClick}
					className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-dashed border-slate-300 dark:border-th-high text-slate-500 dark:text-zinc-400 hover:border-blue-300 dark:hover:border-zinc-500 hover:text-blue-700 dark:hover:text-zinc-200 bg-transparent text-xs font-semibold transition-all cursor-pointer"
				>
					<Plus size={14} />
					<span>Новая</span>
				</button>
			</If>
		</div>
	);
};
