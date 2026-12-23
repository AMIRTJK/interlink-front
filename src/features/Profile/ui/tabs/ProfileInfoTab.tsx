import { memo } from "react";
import { IUser } from "@entities/login";
import { Loader } from "@shared/ui";
import { useCabinetBorders } from "@shared/lib";
import { getThemeInfo, readThemeKey } from "@shared/config";
import { ProfileInfoBordered } from "../designs/bordered/ProfileInfoBordered";
import { ProfileInfoBorderless } from "../designs/borderless/ProfileInfoBorderless";

interface IProps {
	userData: IUser | null;
	isLoading: boolean;
	onEdit: () => void;
	currentTheme?: string;
}

export const ProfileInfoTab = memo(({
	userData,
	isLoading,
	onEdit,
	currentTheme,
}: IProps) => {
	const { hasBorders } = useCabinetBorders();
	const { gradient } = getThemeInfo(currentTheme || readThemeKey());
	const ProfileInfo = hasBorders ? ProfileInfoBordered : ProfileInfoBorderless;

	if (isLoading) {
		return (
			<div className="flex! justify-center! items-center! min-h-110!">
				<Loader />
			</div>
		);
	}

	return <ProfileInfo userData={userData} gradient={gradient} onEdit={onEdit} />;
});
