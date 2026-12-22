export const extractTestPhoneLocal = (fullPhone: string): string => {
	// Removes +992 or 992 prefix and keeps remaining digits
	const cleaned = fullPhone.replace(/^(\+?992)/, "").replace(/\D/g, "");
	return cleaned;
};
