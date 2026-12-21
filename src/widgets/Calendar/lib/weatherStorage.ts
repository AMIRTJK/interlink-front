import type { IWeatherState } from "./weatherModel";

// Кэш прогноза и выбранная точка живут в localStorage: календарь открывается
// без ожидания сети, а геолокацию не нужно спрашивать при каждом входе.
const DUSHANBE_LAT = 38.56;
const DUSHANBE_LON = 68.78;
const WEATHER_CACHE_KEY = "calendar_weather_cache_v6";
const LOCATION_STORAGE_KEY = "calendar_user_location_v1";
const WEATHER_CACHE_TTL_MS = 60 * 60 * 1000; // 1 час

export const loadLocationStorage = (): { lat: number; lon: number } => {
	try {
		const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
		if (raw) return JSON.parse(raw);
	} catch {
		// localStorage недоступен или данные повреждены
	}
	return { lat: DUSHANBE_LAT, lon: DUSHANBE_LON };
};

export const saveLocationStorage = (lat: number, lon: number) => {
	try {
		localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify({ lat, lon }));
	} catch {
		// localStorage недоступен или данные повреждены
	}
};

export const loadWeatherStorage = (): IWeatherState | null => {
	try {
		const raw = localStorage.getItem(WEATHER_CACHE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (Date.now() - parsed.savedAt < WEATHER_CACHE_TTL_MS && parsed.state) {
			return parsed.state;
		}
	} catch {
		// localStorage недоступен или данные повреждены
	}
	return null;
};

export const saveWeatherStorage = (state: IWeatherState) => {
	try {
		localStorage.setItem(
			WEATHER_CACHE_KEY,
			JSON.stringify({ savedAt: Date.now(), state }),
		);
	} catch {
		// localStorage недоступен или данные повреждены
	}
};
