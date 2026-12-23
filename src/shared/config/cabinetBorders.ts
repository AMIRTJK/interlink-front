/**
 * Рамки блоков в личном кабинете и в навигации всего портала (шапка, боковое и
 * нижнее меню). По умолчанию выключены: основной вид — без рамок. Включить прежний вид пользователь может в меню «Внешний вид» шапки.
 */
export const CABINET_BORDERS_STORAGE_KEY = "cabinetBorders";
export const CABINET_BORDERS_CHANGE_EVENT = "cabinetborderschange";

const BORDERS_ON = "on";
const BORDERS_OFF = "off";

export const readCabinetBorders = (): boolean =>
  localStorage.getItem(CABINET_BORDERS_STORAGE_KEY) === BORDERS_ON;

export const writeCabinetBorders = (enabled: boolean) => {
  localStorage.setItem(CABINET_BORDERS_STORAGE_KEY, enabled ? BORDERS_ON : BORDERS_OFF);
  window.dispatchEvent(new Event(CABINET_BORDERS_CHANGE_EVENT));
};
