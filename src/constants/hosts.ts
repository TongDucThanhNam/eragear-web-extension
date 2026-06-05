export const ERAGEAR_APP_HOST_MATCHES = [
	"*://*.eragear.app/*",
	"*://localhost/*",
];

export const GOOGLE_SEARCH_HOST_MATCHES = [
	"*://*.google.com/search*",
	"*://*.google.com.vn/search*",
];

const GOOGLE_SEARCH_HOSTS = new Set(["google.com", "google.com.vn"]);

export function isGoogleSearchUrl(url: string | null | undefined): boolean {
	if (!url) {
		return false;
	}
	try {
		const parsed = new URL(url);
		return (
			GOOGLE_SEARCH_HOSTS.has(parsed.hostname) &&
			parsed.pathname === "/search"
		);
	} catch {
		return false;
	}
}
