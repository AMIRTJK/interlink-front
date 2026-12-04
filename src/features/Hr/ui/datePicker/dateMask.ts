const MAX_DIGITS = 8;

/** Ставит точки по ходу ввода: «17121999» → «17.12.1999». */
export const maskDateInput = (raw: string): string => {
	const digits = raw.replace(/\D/g, "").slice(0, MAX_DIGITS);
	const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)];
	return parts.filter(Boolean).join(".");
};

/** «ДД.ММ.ГГГГ» → «ГГГГ-ММ-ДД»; null, если даты не существует (например 31.02). */
export const parseMaskedDate = (masked: string): string | null => {
	const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(masked);
	if (!match) return null;
	const [, dd, mm, yyyy] = match;
	const day = Number(dd);
	const month = Number(mm) - 1;
	const year = Number(yyyy);
	const d = new Date(year, month, day);
	const isReal = d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
	return isReal ? `${yyyy}-${mm}-${dd}` : null;
};
