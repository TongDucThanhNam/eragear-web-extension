import { browser } from "wxt/browser";
import { ERAGEAR_APP_HOST_MATCHES } from "@/constants/hosts";
import {
	type EragearReceiveReadMessage,
	type EragearReceiveSearchMessage,
	isReadPayload,
	isSearchResults,
	isWindowSearchRequest,
} from "@/utils/extension-protocol";

export default defineContentScript({
	matches: ERAGEAR_APP_HOST_MATCHES,
	main(ctx) {
		const appOrigin = window.location.origin;

		const postToApp = (
			message: EragearReceiveSearchMessage | EragearReceiveReadMessage,
		) => {
			window.postMessage(message, appOrigin);
		};

		const windowListener = (event: MessageEvent) => {
			if (event.source !== window || event.origin !== appOrigin) {
				return;
			}
			if (!isWindowSearchRequest(event.data)) {
				return;
			}
			const query = event.data.query.trim();
			if (!query) {
				return;
			}
			browser.runtime.sendMessage({ type: "CMD_SEARCH", query }).catch((error) => {
				console.warn("Bridge: Failed to forward search request", error);
			});
		};

		const runtimeListener = (
			message: EragearReceiveSearchMessage | EragearReceiveReadMessage,
		) => {
			switch (message.type) {
				case "ERAGEAR_RECEIVE_SEARCH":
					if (!isSearchResults(message.data)) {
						return false;
					}
					postToApp(message);
					return false;
				case "ERAGEAR_RECEIVE_READ":
					if (!isReadPayload(message.data)) {
						return false;
					}
					postToApp(message);
					return false;
				default:
					return false;
			}
		};

		window.addEventListener("message", windowListener);
		browser.runtime.onMessage.addListener(runtimeListener);

		ctx.onInvalidated(() => {
			window.removeEventListener("message", windowListener);
			browser.runtime.onMessage.removeListener(runtimeListener);
		});
	},
});
