import { browser } from "wxt/browser";
import { parseWebpageToMarkdown } from "@/utils/markdown-converter";
import type {
	ExtractContentRequest,
	ExtractContentResponse,
} from "@/utils/extension-protocol";
import { isContextInvalidatedError } from "@/utils/extension-errors";

export default defineContentScript({
	matches: ["*://*/*"],
	registration: "runtime",
	main(ctx) {
		const listener = (
			message: ExtractContentRequest,
			_sender: unknown,
			sendResponse: (response: ExtractContentResponse) => void,
		) => {
			if (message.type !== "CMD_EXTRACT_CONTENT") {
				return false;
			}
			parseWebpageToMarkdown(document)
				.then((result) => {
					sendResponse({ success: true, data: result });
				})
				.catch((error) => {
					if (isContextInvalidatedError(error)) {
						return;
					}
					console.error("Extraction failed:", error);
					sendResponse({
						success: false,
						error: (error as Error).message,
					});
				});

			return true;
		};

		browser.runtime.onMessage.addListener(listener);
		ctx.onInvalidated(() => {
			browser.runtime.onMessage.removeListener(listener);
		});
	},
});
