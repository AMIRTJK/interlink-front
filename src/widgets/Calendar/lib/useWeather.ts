import { useEffect, useCallback, useMemo, useSyncExternalStore } from "react";
import dayjs, { Dayjs } from "dayjs";
import {
	mapWeatherCode,
	WEATHER_PAST_DAYS,
	WEATHER_FORECAST_DAYS,
	WEATHER_REQUEST_TIMEOUT_MS,
	type IDayWeatherInfo,
	type IWeatherState,
} from "./weatherModel";
import {
	loadLocationStorage,
	saveLocationStorage,
	loadWeatherStorage,
	saveWeatherStorage,
} from "./weatherStorage";

export {
	mapWeatherCode,
	WEATHER_PAST_DAYS,
	WEATHER_FORECAST_DAYS,
	WEATHER_REQUEST_TIMEOUT_MS,
	type IDayWeatherInfo,
	type IWeatherState,
} from "./weatherModel";
export { loadLocationStorage } from "./weatherStorage";

const INITIAL_LOADING_WEATHER: IWeatherState = {
	current: null,
	dailyMap: {},
	isLoading: true,
};

let cachedWeather: IWeatherState | null = loadWeatherStorage();
let activeWeatherPromise: Promise<IWeatherState> | null = null;
let hasRequestedGeo = false;
const listeners = new Set<() => void>();

const notifyListeners = () => {
	listeners.forEach((listener) => listener());
};

const subscribeWeather = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const getWeatherSnapshot = (): IWeatherState =>
	cachedWeather ?? INITIAL_LOADING_WEATHER;

const executeWeatherFetch = async (
	lat: number,
	lon: number,
): Promise<IWeatherState> => {
	try {
		const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&past_days=${WEATHER_PAST_DAYS}&forecast_days=${WEATHER_FORECAST_DAYS}`;
		const res = await fetch(url, { signal: AbortSignal.timeout(WEATHER_REQUEST_TIMEOUT_MS) });
		if (!res.ok) throw new Error("Weather request failed");
		const json = await res.json();

		const map: Record<string, IDayWeatherInfo> = {};

		if (json?.daily?.time && Array.isArray(json.daily.time)) {
			json.daily.time.forEach((dateStr: string, index: number) => {
				const code = json.daily.weather_code?.[index] ?? 0;
				const rawMax = json.daily.temperature_2m_max?.[index] ?? 20;
				const rawMin = json.daily.temperature_2m_min?.[index] ?? rawMax;
				const maxTemp = Math.round(rawMax);
				const { description, weatherType } = mapWeatherCode(code);
				const formattedTemp = maxTemp > 0 ? `+${maxTemp}°C` : `${maxTemp}°C`;

				map[dateStr] = {
					temp: formattedTemp,
					description,
					weatherType,
					max: rawMax,
					min: rawMin,
				};
			});
		}

		let currentInfo: IDayWeatherInfo | null = null;

		if (json?.current) {
			const rawTemp = Math.round(json.current.temperature_2m);
			const formattedTemp = rawTemp > 0 ? `+${rawTemp}°C` : `${rawTemp}°C`;
			const { description, weatherType } = mapWeatherCode(
				json.current.weather_code ?? 0,
			);
			currentInfo = {
				temp: formattedTemp,
				description,
				weatherType,
			};
		}

		const finalState: IWeatherState = {
			current: currentInfo,
			dailyMap: map,
			isLoading: false,
		};

		cachedWeather = finalState;
		saveWeatherStorage(finalState);
		notifyListeners();
		return finalState;
	} catch {
		const fallbackState: IWeatherState = {
			current: null,
			dailyMap: {},
			isLoading: false,
		};
		cachedWeather = fallbackState;
		notifyListeners();
		return fallbackState;
	} finally {
		activeWeatherPromise = null;
	}
};

const detectLocationInBackground = () => {
	if (hasRequestedGeo || typeof navigator === "undefined" || !("geolocation" in navigator)) {
		return;
	}
	hasRequestedGeo = true;

	navigator.geolocation.getCurrentPosition(
		(pos) => {
			const { latitude, longitude } = pos.coords;
			const saved = loadLocationStorage();
			if (
				Math.abs(latitude - saved.lat) > 0.2 ||
				Math.abs(longitude - saved.lon) > 0.2
			) {
				saveLocationStorage(latitude, longitude);
				executeWeatherFetch(latitude, longitude);
			}
		},
		() => {},
		{ timeout: 6000, maximumAge: 600000 },
	);
};

const getOrFetchWeather = (): Promise<IWeatherState> => {
	detectLocationInBackground();

	if (cachedWeather && !cachedWeather.isLoading) {
		return Promise.resolve(cachedWeather);
	}
	if (activeWeatherPromise) {
		return activeWeatherPromise;
	}

	const loc = loadLocationStorage();
	activeWeatherPromise = executeWeatherFetch(loc.lat, loc.lon);
	return activeWeatherPromise;
};

export const useWeather = () => {
	const weatherState = useSyncExternalStore(
		subscribeWeather,
		getWeatherSnapshot,
	);

	useEffect(() => {
		if (!cachedWeather) {
			void getOrFetchWeather();
		}
	}, []);

	const { current: currentWeather, dailyMap, isLoading } = weatherState;

	const getAnyWeatherForDate = useCallback(
		(date: Dayjs): IDayWeatherInfo | null => {
			const dateStr = date.format("YYYY-MM-DD");
			if (dailyMap[dateStr]) {
				return dailyMap[dateStr];
			}
			if (date.isSame(dayjs(), "day") && currentWeather) {
				return currentWeather;
			}
			return null;
		},
		[dailyMap, currentWeather],
	);

	// Показываем погоду только начиная с СЕГОДНЯ и до конца текущей недели (воскресенье)
	const getWeatherForDate = useCallback(
		(date: Dayjs): IDayWeatherInfo | null => {
			const today = dayjs().startOf("day");
			const target = date.startOf("day");
			if (target.isBefore(today) || target.isAfter(today.endOf("isoWeek"))) {
				return null;
			}
			return getAnyWeatherForDate(date);
		},
		[getAnyWeatherForDate],
	);

	return useMemo(
		() => ({
			current: currentWeather,
			getWeatherForDate,
			getAnyWeatherForDate,
			isLoading,
		}),
		[currentWeather, getWeatherForDate, getAnyWeatherForDate, isLoading],
	);
};

