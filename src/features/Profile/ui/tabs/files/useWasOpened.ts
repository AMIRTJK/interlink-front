import { useState } from "react";

/**
 * `true` с первого открытия и дальше: код окна не грузится заранее, а после
 * закрытия окно остаётся в дереве и доигрывает анимацию выхода.
 */
export const useWasOpened = (isOpen: boolean) => {
	const [wasOpened, setWasOpened] = useState(isOpen);
	if (isOpen && !wasOpened) setWasOpened(true);

	return wasOpened;
};
