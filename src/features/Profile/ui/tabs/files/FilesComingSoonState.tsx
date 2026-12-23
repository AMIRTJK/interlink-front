import { Trash2, Sparkles } from "lucide-react";

interface IProps {
	mode: "trash" | "ai";
}

const CONTENT = {
	trash: {
		icon: Trash2,
		title: "Корзина скоро будет доступна",
		description:
			"Здесь будут храниться удалённые файлы с возможностью восстановления.",
	},
	ai: {
		icon: Sparkles,
		title: "AI Ассистент скоро будет доступен",
		description:
			"Помощник сможет искать по содержимому документов, делать сводки и отвечать на вопросы.",
	},
} as const;

export const FilesComingSoonState = ({ mode }: IProps) => {
	const { icon: Icon, title, description } = CONTENT[mode];

	return (
		<div className="flex flex-col items-center justify-center py-24 px-6 text-center">
			<div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-th-raised border border-blue-100 dark:border-th-high flex items-center justify-center mb-4 text-blue-600 dark:text-th-accent-400">
				<Icon size={28} />
			</div>
			<h3 className="text-base font-bold text-slate-800 dark:text-zinc-100 mb-1.5">
				{title}
			</h3>
			<p className="text-xs font-medium text-slate-500 dark:text-zinc-400 max-w-sm leading-relaxed">
				{description}
			</p>
		</div>
	);
};
