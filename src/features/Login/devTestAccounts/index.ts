import { lazy } from "react";

// Окно вместе со списком аккаунтов нужно только по кнопке, на вход его не грузим.
export const DevTestAccountsModal = lazy(() =>
	import("./DevTestAccountsModal").then((m) => ({
		default: m.DevTestAccountsModal,
	})),
);
export { DevTestAccountsButton } from "./DevTestAccountsButton";
export { extractTestPhoneLocal } from "./extractTestPhoneLocal";
