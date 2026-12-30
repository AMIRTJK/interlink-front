import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { If } from "@shared/ui";
import { getInputClasses } from "../lib";
import { DatePickerCalendar } from "./datePicker/DatePickerCalendar";
import { DatePickerYears } from "./datePicker/DatePickerYears";
import { DatePickerMonths } from "./datePicker/DatePickerMonths";
import { maskDateInput, parseMaskedDate } from "./datePicker/dateMask";

type TPickerView = "calendar" | "months" | "years";

interface ICustomDatePickerProps {
	value?: string;
	onChange?: (v: string) => void;
	hasError?: boolean;
	disabled?: boolean;
	/** Показать кнопку очистки; очищенная дата приходит в onChange пустой строкой. */
	allowClear?: boolean;
	/** Что открыть, пока дата не выбрана: дату рождения листать по месяцам долго. */
	emptyView?: TPickerView;
}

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
	allowClear,
	emptyView = "years",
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

	const handleToggle = () => {
		if (disabled) return;
		if (!open) setView(value ? "calendar" : emptyView);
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
		if (allowClear && !masked) onChange?.("");
		const iso = parseMaskedDate(masked);
		if (iso) onChange?.(iso);
	};

	// Недописанную или несуществующую дату не сохраняем — возвращаем последнюю верную.
	const handleTextBlur = () => {
		if (!parseMaskedDate(text)) setText(formattedValue);
	};

	const isClearable = Boolean(allowClear && value && !disabled);

	const handleClear = () => {
		onChange?.("");
		setOpen(false);
	};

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
					className={`${getInputClasses(hasError, disabled)} h-11 pl-9 ${isClearable ? "pr-9" : "pr-3"}`}
				/>
				<If is={isClearable}>
					<button
						type="button"
						aria-label="Очистить дату"
						onClick={handleClear}
						className="absolute right-2 top-1/2 flex -translate-y-1/2 cursor-pointer rounded-md p-1 text-gray-400 outline-th-accent-500 hover:text-red-500 focus-visible:outline-2 dark:text-slate-500 dark:hover:text-red-400"
					>
						<X size={14} />
					</button>
				</If>
			</div>

			<If is={open}>
				<div className="absolute z-20 mt-1 w-64 p-3.5 rounded-2xl border border-gray-200 dark:border-th-raised ui-glass-overlay bg-white dark:bg-th-base shadow-xl flex flex-col gap-2">
					<If is={view === "calendar"}>
						<DatePickerCalendar
							year={currentYear}
							month={currentMonth}
							selectedDate={selectedDate}
							onPrevMonth={handlePrevMonth}
							onNextMonth={handleNextMonth}
							onMonthsClick={() => setView("months")}
							onYearsClick={() => setView("years")}
							onSelectDay={handleSelectDay}
						/>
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
