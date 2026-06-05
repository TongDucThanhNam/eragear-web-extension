export const ERAGEAR_UTM_PARAM = "utm_source";
export const ERAGEAR_UTM_SOURCE = "eragear.app";
export const ERAGEAR_SESSION_KEY = "eragear_active";

export function buildGoogleSearchUrl(query: string): string {
	const trimmed = query.trim();
	return `https://www.google.com/search?q=${encodeURIComponent(
		trimmed,
	)}&${ERAGEAR_UTM_PARAM}=${ERAGEAR_UTM_SOURCE}`;
}
