import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
	ChevronLeft,
	ChevronRight,
	ChevronDown,
	Calendar as CalendarIcon,
} from "lucide-react";
import { If } from "@shared/ui";
import {
	MONTHS,
	WEEKDAYS,
	getDaysInMonth,
	getFirstDayOfMonth,
	getInputClasses,
} from "../lib";
import { DatePickerYears } from "./datePicker/DatePickerYears";
import { DatePickerMonths } from "./datePicker/DatePickerMonths";
import { maskDateInput, parseMaskedDate } from "./datePicker/dateMask";

type TPickerView = "calendar" | "months" | "years";

interface ICustomDatePickerProps {
	value?: string;
	onChange?: (v: string) => void;
	hasError?: boolean;
	disabled?: boolean;
}

const NAV_BTN_CLASS =
	"p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-th-raised text-gray-500 dark:text-slate-400 cursor-pointer";
const HEADER_BTN_CLASS =
	"flex items-center gap-0.5 text-xs font-bold text-gray-800 dark:text-slate-200 hover:text-th-accent-600 dark:hover:text-th-accent-400 px-1.5 py-0.5 rounded-lg hover:bg-gray-100 dark:hover:bg-th-raised cursor-pointer";

const getSafeInitialDate = (val?: string) => {
	if (!val) return new Date();
	const d = new Date(val);
	return isNaN(d.getTime()) ? new Date() : d;
};

export const CustomDatePicker = ({
	value,
	onChange,
	hasError,
	disabled,
}: ICustomDatePickerProps) => {
	const ref = useRef<HTMLDivElement>(null);
	const [open, setOpen] = useState(false);
	const [view, setView] = useState<TPickerView>("calendar");

	const initialDate = getSafeInitialDate(value);
	const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
	const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());
	const [prevValue, setPrevValue] = useState(value);

	if (prevValue !== value) {
		setPrevValue(value);
		if (value) {
			const d = new Date(value);
			if (!isNaN(d.getTime())) {
				setCurrentYear(d.getFullYear());
				setCurrentMonth(d.getMonth());
			}
		}
	}

	useEffect(() => {
		const handler = (e: MouseEvent) => {
			if (ref.current && !ref.current.contains(e.target as Node)) {
				setOpen(false);
			}
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);

	// Дату рождения листать по месяцам долго: без значения сразу открываем выбор года.
	const handleToggle = () => {
		if (disabled) return;
		if (!open) setView(value ? "calendar" : "years");
		setOpen((o) => !o);
	};

	const handlePrevMonth = () => {
		const isJan = currentMonth === 0;
		setCurrentMonth(isJan ? 11 : currentMonth - 1);
		if (isJan) setCurrentYear((y) => y - 1);
	};

	const handleNextMonth = () => {
		const isDec = currentMonth === 11;
		setCurrentMonth(isDec ? 0 : currentMonth + 1);
		if (isDec) setCurrentYear((y) => y + 1);
	};

	const handleSelectDay = (day: number) => {
		const mm = String(currentMonth + 1).padStart(2, "0");
		const dd = String(day).padStart(2, "0");
		onChange?.(`${currentYear}-${mm}-${dd}`);
		setOpen(false);
	};

	const handleSelectYear = (y: number) => {
		setCurrentYear(y);
		setView("months");
	};

	const handleSelectMonth = (m: number) => {
		setCurrentMonth(m);
		setView("calendar");
	};

	const parsedDate = value ? new Date(value) : null;
	const isValidDate = parsedDate !== null && !isNaN(parsedDate.getTime());
	const formattedValue = isValidDate && parsedDate ? parsedDate.toLocaleDateString("ru-RU") : "";
	const selectedDate = isValidDate ? parsedDate : null;

	const [text, setText] = useState(formattedValue);
	const [prevFormattedValue, setPrevFormattedValue] = useState(formattedValue);

	if (prevFormattedValue !== formattedValue) {
		setPrevFormattedValue(formattedValue);
		setText(formattedValue);
	}

	const handleTextChange = (e: ChangeEvent<HTMLInputElement>) => {
		const masked = maskDateInput(e.target.value);
		setText(masked);
		const iso = parseMaskedDate(masked);
		if (iso) onChange?.(iso);
	};

	// Недописанную или несуществующую дату не сохраняем — возвращаем последнюю верную.
	const handleTextBlur = () => {
		if (!parseMaskedDate(text)) setText(formattedValue);
	};

	const days = Array(getFirstDayOfMonth(currentYear, currentMonth)).fill(null)
		.concat(Array.from({ length: getDaysInMonth(currentYear, currentMonth) }, (_, i) => i + 1));

	return (
		<div className="relative" ref={ref}>
			<div className="relative">
				<button
					type="button"
					disabled={disabled}
					aria-label="Открыть календарь"
					onClick={handleToggle}
					className="absolute left-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-th-accent-600 dark:text-slate-500 dark:hover:text-th-accent-400 cursor-pointer flex"
				>
					<CalendarIcon size={14} />
				</button>
				<input
					type="text"
					inputMode="numeric"
					placeholder="ДД.ММ.ГГГГ"
					disabled={disabled}
					value={text}
					onChange={handleTextChange}
					onBlur={handleTextBlur}
					className={`${getInputClasses(hasError, disabled)} h-11 pl-9 pr-3`}
				/>
			</div>

			<If is={open}>
				<div className="absolute z-20 mt-1 w-64 p-3.5 rounded-2xl border border-gray-200 dark:border-th-raised ui-glass-overlay bg-white dark:bg-th-base shadow-xl flex flex-col gap-2">
					<If is={view === "calendar"}>
						<div className="flex items-center justify-between border-b border-gray-100 dark:border-th-raised/80 pb-2">
							<button type="button" aria-label="Предыдущий месяц" onClick={handlePrevMonth} className={NAV_BTN_CLASS}>
								<ChevronLeft size={16} />
							</button>
							<div className="flex items-center gap-1">
								<button type="button" onClick={() => setView("months")} className={HEADER_BTN_CLASS}>
									{MONTHS[currentMonth]}
									<ChevronDown size={12} />
								</button>
								<button type="button" onClick={() => setView("years")} className={HEADER_BTN_CLASS}>
									{currentYear}
									<ChevronDown size={12} />
								</button>
							</div>
							<button type="button" aria-label="Следующий месяц" onClick={handleNextMonth} className={NAV_BTN_CLASS}>
								<ChevronRight size={16} />
							</button>
						</div>

						<div className="grid grid-cols-7 gap-1 text-center">
							{WEEKDAYS.map((d) => (
								<span
									key={d}
									className="text-[10px] font-semibold text-gray-400 dark:text-slate-500 py-1"
								>
									{d}
								</span>
							))}

							{days.map((day, idx) => {
								const isSel =
									day !== null &&
									selectedDate &&
									selectedDate.getDate() === day &&
									selectedDate.getMonth() === currentMonth &&
									selectedDate.getFullYear() === currentYear;
								return (
									<div
										key={idx}
										className="h-7 w-7 flex items-center justify-center m-auto"
									>
										<If is={day !== null}>
											<button
												type="button"
												onClick={() => handleSelectDay(day!)}
												className={`h-7 w-7 flex items-center justify-center rounded-lg text-xs font-semibold cursor-pointer ${
													isSel
														? "bg-th-accent-600! text-white!"
														: "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-th-raised"
												}`}
											>
												{day}
											</button>
										</If>
									</div>
								);
							})}
						</div>
					</If>

					<If is={view === "months"}>
						<DatePickerMonths
							year={currentYear}
							selectedMonth={currentMonth}
							onSelect={handleSelectMonth}
							onYearClick={() => setView("years")}
						/>
					</If>

					<If is={view === "years"}>
						<DatePickerYears selectedYear={currentYear} onSelect={handleSelectYear} />
					</If>
				</div>
			</If>
		</div>
	);
};
