import type { SearchResult } from "@/utils/extension-protocol";

type NullableText = string | null | undefined;

function normalizeGoogleUrl(rawUrl: NullableText): string | null {
	if (!rawUrl) {
		return null;
	}
	try {
		if (rawUrl.startsWith("/url?q=")) {
			const query = rawUrl.split("?")[1] ?? "";
			const extracted = new URLSearchParams(query).get("q");
			return extracted ?? null;
		}
		if (!rawUrl.startsWith("http")) {
			return null;
		}
		return rawUrl;
	} catch {
		return null;
	}
}

function addResult(
	results: SearchResult[],
	seenUrls: Set<string>,
	title: NullableText,
	url: NullableText,
	snippet: NullableText,
) {
	if (!title) {
		return;
	}
	const normalizedUrl = normalizeGoogleUrl(url);
	if (!normalizedUrl || seenUrls.has(normalizedUrl)) {
		return;
	}
	results.push({
		title: title.trim(),
		url: normalizedUrl,
		snippet: (snippet || "").trim(),
	});
	seenUrls.add(normalizedUrl);
}

export function scrapeGoogleResults(
	documentRef: Document = document,
	limit = 10,
): SearchResult[] {
	const results: SearchResult[] = [];
	const seenUrls = new Set<string>();

	// Strategy 1: Standard Search Results (div.g)
	documentRef.querySelectorAll("div.g").forEach((el) => {
		const titleEl = el.querySelector("h3");
		const linkEl = el.querySelector("a");
		const snippetEl =
			el.querySelector('div[style*="-webkit-line-clamp"]') ||
			el.querySelector('div[data-sncf="1"]');
		addResult(
			results,
			seenUrls,
			titleEl?.textContent,
			linkEl?.getAttribute("href"),
			snippetEl?.textContent,
		);
	});

	// Strategy 2: Video/Featured wrappers
	if (results.length < 3) {
		documentRef
			.querySelectorAll("div[data-hveid], div.MjYud")
			.forEach((el) => {
				const titleEl = el.querySelector("h3");
				const linkEl = el.querySelector("a");
				const snippetEl = el.querySelector("div.VwiC3b");
				addResult(
					results,
					seenUrls,
					titleEl?.textContent,
					linkEl?.getAttribute("href"),
					snippetEl?.textContent,
				);
			});
	}

	// Strategy 3: "Nuclear" fallback
	if (results.length < 3) {
		documentRef.querySelectorAll("a").forEach((linkEl) => {
			const h3 = linkEl.querySelector("h3");
			if (!h3) {
				return;
			}
			const parent = linkEl.closest("div");
			const snippet = parent?.textContent?.substring(0, 150) || "";
			addResult(
				results,
				seenUrls,
				h3.textContent,
				linkEl.getAttribute("href"),
				snippet,
			);
		});
	}

	return results.slice(0, limit);
}
