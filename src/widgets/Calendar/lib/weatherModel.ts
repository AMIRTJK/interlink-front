import type { WeatherType } from "../model";

export interface IDayWeatherInfo {
	temp: string;
	description: string;
	weatherType: WeatherType;
	// Сырые значения дня (только из дневного прогноза): дробная часть и H/L в капсулах.
	max?: number;
	min?: number;
	// Дата дальше окна прогноза: погода тех же дат прошлого года, а не прогноз.
	isEstimate?: boolean;
}

export interface IWeatherState {
	current: IDayWeatherInfo | null;
	dailyMap: Record<string, IDayWeatherInfo>;
	isLoading: boolean;
}

export const mapWeatherCode = (
	code: number,
): { description: string; weatherType: WeatherType } => {
	if (code === 0) {
		return { description: "Ясно", weatherType: "sun" };
	}
	if (code === 1 || code === 2) {
		return { description: "Переменная облачность", weatherType: "sun-cloud" };
	}
	if (code === 3 || code === 45 || code === 48) {
		return { description: "Пасмурно", weatherType: "cloud" };
	}
	if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
		return { description: "Дождь", weatherType: "rain" };
	}
	if ([71, 73, 75, 77, 85, 86].includes(code)) {
		return { description: "Снег", weatherType: "snow" };
	}
	if ([95, 96, 99].includes(code)) {
		return { description: "Гроза", weatherType: "rain" };
	}
	return { description: "Облачно", weatherType: "cloud" };
};

// Сетка месяца начинается до 41 дня раньше сегодняшнего: фактическую погоду берём с запасом.
/** Погода — украшение: без интернета запрос не должен висеть до системного таймаута. */
export const WEATHER_REQUEST_TIMEOUT_MS = 8000;

export const WEATHER_PAST_DAYS = 45;
// Максимум open-meteo: хватает на хвост сетки месяца после текущего дня.
export const WEATHER_FORECAST_DAYS = 16;
