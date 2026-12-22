/** Склонение слова «событие» под число. */
export const formatEventsWord = (count: number): string => {
	const mod100 = count % 100;
	const mod10 = count % 10;
	if (mod100 >= 11 && mod100 <= 14) return "событий";
	if (mod10 === 1) return "событие";
	if (mod10 >= 2 && mod10 <= 4) return "события";
	return "событий";
};
