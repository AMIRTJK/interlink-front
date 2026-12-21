import { useCallback, useRef, useState } from "react";
import { ApiRoutes } from "@shared/api";
import { tokenControl, validateFile } from "@shared/lib";
import { useMutationQuery } from "@shared/lib/hooks";
import { toast } from "@shared/lib/toast";
import { MAX_PHOTO_SIZE_MB } from "./profileInfoLib";

const AVATAR_VALIDATION_OPTIONS = {
	maxMb: MAX_PHOTO_SIZE_MB,
	mime: ["image/*"],
} as const;

export const useProfileAvatarUpload = (photoDeps: {
	photoUrl?: string | null;
	photoPath?: string | null;
}) => {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const photoKey = `${photoDeps.photoUrl ?? ""}|${photoDeps.photoPath ?? ""}`;
	const [failedPhotoKey, setFailedPhotoKey] = useState<string | null>(null);
	const avatarError = failedPhotoKey === photoKey;

	const { mutate: uploadAvatar, isPending: isUploading } =
		useMutationQuery<FormData>({
			url: ApiRoutes.UPDATE_ME,
			method: "POST",
			messages: {
				success: "Фото профиля обновлено",
				error: "Ошибка при загрузке фото",
				invalidate: [
					ApiRoutes.AUTH_ME,
					`${ApiRoutes.FETCH_USER_BY_ID}${tokenControl.getUserId()}`,
				],
			},
		});

	const handleAvatarClick = useCallback(() => {
		fileInputRef.current?.click();
	}, []);

	const handleFileChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const file = e.target.files?.[0];
			if (file) {
				const check = validateFile(file, AVATAR_VALIDATION_OPTIONS);
				if (!check.ok) {
					toast.error(check.error);
				} else {
					const formData = new FormData();
					formData.append("_method", "PATCH");
					formData.append("photo", file);
					uploadAvatar(formData);
				}
			}
			e.target.value = "";
		},
		[uploadAvatar],
	);

	const handleAvatarError = useCallback(
		() => setFailedPhotoKey(photoKey),
		[photoKey],
	);

	return {
		fileInputRef,
		avatarError,
		isUploading,
		handleAvatarClick,
		handleFileChange,
		handleAvatarError,
	};
};
