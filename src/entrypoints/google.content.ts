import { browser } from "wxt/browser";
import type { ScrapeGoogleRequest } from "@/utils/extension-protocol";
import { scrapeGoogleResults } from "@/utils/google-search";
import { GOOGLE_SEARCH_HOST_MATCHES } from "@/constants/hosts";

export default defineContentScript({
	matches: GOOGLE_SEARCH_HOST_MATCHES,
	main(ctx) {
		const listener = (
			message: ScrapeGoogleRequest,
			_sender: unknown,
			sendResponse: (response: ReturnType<typeof scrapeGoogleResults>) => void,
		) => {
			if (message.type !== "CMD_SCRAPE_GOOGLE") {
				return false;
			}

			const results = scrapeGoogleResults(document);
			sendResponse(results);
			return false;
		};

		browser.runtime.onMessage.addListener(listener);
		ctx.onInvalidated(() => {
			browser.runtime.onMessage.removeListener(listener);
		});
	},
});
