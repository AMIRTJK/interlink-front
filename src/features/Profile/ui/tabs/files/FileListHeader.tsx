import { If } from "@shared/ui";
import type { IApiFile } from "./lib";

interface IProps {
	files: IApiFile[];
	selectedFileIds: number[];
	showSharedWith?: boolean;
	onSelectAll?: (ids: number[]) => void;
	onDeselectAll?: (ids: number[]) => void;
}

export const FileListHeader = ({
	files,
	selectedFileIds,
	showSharedWith,
	onSelectAll,
	onDeselectAll,
}: IProps) => {
	return (
		<thead>
			<tr className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider uppercase border-b border-slate-200/80 dark:border-th-raised">
				<If is={!!showSharedWith}>
					<th className="py-3 px-2 w-10 text-center">
						<input
							type="checkbox"
							checked={files.length > 0 && files.every((file) => selectedFileIds.includes(file.id))}
							onChange={(e) => {
								const fileIds = files.map((f) => f.id);
								if (e.target.checked) {
									onSelectAll?.(fileIds);
								} else {
									onDeselectAll?.(fileIds);
								}
							}}
							className="rounded border-slate-200 dark:border-th-raised text-th-accent-600 focus:ring-th-accent-500/20 w-4 h-4 cursor-pointer"
						/>
					</th>
				</If>
				<th className="py-3 px-3">НАЗВАНИЕ</th>
				<th className="py-3 px-2 w-[170px] xl:w-[210px]">ВЛАДЕЛЕЦ</th>
				<If is={!!showSharedWith}>
					<th className="py-3 px-2 w-[76px] xl:w-[96px]">ДОСТУП</th>
				</If>
				<th className="py-3 px-2 w-[64px] xl:w-[84px]">ТИП</th>
				<th className="py-3 px-2 w-[78px] xl:w-[96px]">РАЗМЕР</th>
				<th className="py-3 px-2 w-[96px] xl:w-[116px]">ДАТА</th>
				<th className="py-3 px-2 w-[168px] xl:w-[192px] text-right">ДЕЙСТВИЯ</th>
			</tr>
		</thead>
	);
};
