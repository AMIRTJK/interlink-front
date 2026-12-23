import { useRef, useState, useEffect } from "react";
import { ChevronDown, ArrowUp, ArrowDown } from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import { SORT_LABELS, SORT_OPTIONS } from "./filesHeaderModel";
import type { TFilesSort, TFilesSortDir } from "./filesTabModel";

interface IProps {
	sortBy: TFilesSort;
	onSortChange: (val: TFilesSort) => void;
	sortDir: TFilesSortDir;
	onSortDirToggle: () => void;
}

export const FilesHeaderSort = ({
	sortBy,
	onSortChange,
	sortDir,
	onSortDirToggle,
}: IProps) => {
	const [sortOpen, setSortOpen] = useState(false);
	const sortRef = useRef<HTMLDivElement>(null);
	const sortDirLabel = sortDir === "asc" ? "По возрастанию" : "По убыванию";

	useEffect(() => {
		if (!sortOpen) return;
		const handleClickOutside = (e: MouseEvent) => {
			if (sortRef.current && !sortRef.current.contains(e.target as Node))
				setSortOpen(false);
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [sortOpen]);

	return (
		<div className="flex items-center gap-3">
			<div className="relative" ref={sortRef}>
				<button
					onClick={() => setSortOpen((prev) => !prev)}
					className="h-[38px] min-w-[116px] flex items-center justify-between gap-2 px-4 ui-glass-soft bg-slate-50 dark:bg-th-raised/80 text-slate-600 dark:text-zinc-300 rounded-full text-sm hover:text-th-accent-600 dark:hover:text-th-accent-400 hover:shadow-md transition-all font-medium cursor-pointer"
				>
					<span>{SORT_LABELS[sortBy]}</span>
					<ChevronDown
						size={14}
						className={`text-slate-400 transition-transform ${sortOpen ? "rotate-180" : ""}`}
					/>
				</button>

				<If is={sortOpen}>
					<div className="ui-glass-overlay absolute right-0 mt-1.5 w-36 bg-white dark:bg-th-raised rounded-2xl shadow-xl p-1.5 space-y-0.5 overflow-hidden z-50">
						{SORT_OPTIONS.map((option) => (
							<button
								key={option}
								onClick={() => {
									onSortChange(option);
									setSortOpen(false);
								}}
								className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
									sortBy === option
										? "bg-th-accent-500/15 dark:bg-th-accent-500/20 text-th-accent-700 dark:text-th-accent-300 font-semibold"
										: "text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-th-high/70"
								}`}
							>
								{SORT_LABELS[option]}
							</button>
						))}
					</div>
				</If>
			</div>

			<Tooltip title={sortDirLabel}>
				<button
					type="button"
					onClick={onSortDirToggle}
					aria-label={sortDirLabel}
					className="h-[38px] w-[38px] flex items-center justify-center ui-glass-soft bg-slate-50 dark:bg-th-raised/80 rounded-full text-slate-500 dark:text-zinc-300 hover:text-th-accent-600 dark:hover:text-th-accent-400 hover:shadow-md cursor-pointer transition-all"
				>
					{sortDir === "asc" ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
				</button>
			</Tooltip>
		</div>
	);
};
