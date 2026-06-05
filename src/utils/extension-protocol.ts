import type { ExtractedContent } from "@/utils/markdown-converter";

export type SearchResult = {
	title: string;
	url: string;
	snippet: string;
};

export const DEFAULT_TAG = "clippings";
export const DEFAULT_TAGS = [DEFAULT_TAG];

export type ClipMetadata = {
	title: string;
	url: string;
	author: string;
	published: string;
	created: string;
	description: string;
	tags: string;
	siteName: string;
};

export type ReadPayload = {
	title: string;
	url: string;
	author: string;
	published: string;
	created: string;
	description: string;
	tags: string[];
	siteName: string;
	content: string;
	excerpt: string;
};

export type ExtractContentRequest = { type: "CMD_EXTRACT_CONTENT" };
export type ExtractContentResponse =
	| { success: true; data: ExtractedContent }
	| { success: false; error: string };

export type ScrapeGoogleRequest = { type: "CMD_SCRAPE_GOOGLE" };
export type ForwardSearchResultsMessage = {
	type: "CMD_FORWARD_SEARCH_RESULTS";
	data: SearchResult[];
};
export type SearchRequestMessage = { type: "CMD_SEARCH"; query: string };
export type EragearReceiveSearchMessage = {
	type: "ERAGEAR_RECEIVE_SEARCH";
	data: SearchResult[];
};
export type EragearReceiveReadMessage = {
	type: "ERAGEAR_RECEIVE_READ";
	data: ReadPayload;
};

export type ExtensionMessage =
	| ExtractContentRequest
	| ScrapeGoogleRequest
	| ForwardSearchResultsMessage
	| SearchRequestMessage
	| EragearReceiveSearchMessage
	| EragearReceiveReadMessage;

export type WindowMessage =
	| { type: "ERAGEAR_REQUEST_SEARCH"; query: string }
	| EragearReceiveSearchMessage
	| EragearReceiveReadMessage;

export function isNonEmptyString(value: unknown): value is string {
	return typeof value === "string" && value.trim().length > 0;
}

export function parseTags(tags: string): string[] {
	const parsed = tags
		.split(",")
		.map((tag) => tag.trim())
		.filter((tag) => tag.length > 0);
	return parsed.length > 0 ? parsed : DEFAULT_TAGS;
}

export function buildReadPayload(
	metadata: ClipMetadata,
	content: string,
): ReadPayload | null {
	if (!isNonEmptyString(metadata.title)) {
		return null;
	}
	if (!isNonEmptyString(metadata.url)) {
		return null;
	}
	if (!isNonEmptyString(content)) {
		return null;
	}

	return {
		title: metadata.title.trim(),
		url: metadata.url.trim(),
		author: metadata.author.trim(),
		published: metadata.published.trim(),
		created: metadata.created.trim(),
		description: metadata.description.trim(),
		tags: parseTags(metadata.tags),
		siteName: metadata.siteName.trim(),
		content,
		excerpt: metadata.description.trim(),
	};
}

export function isSearchResult(value: unknown): value is SearchResult {
	if (!value || typeof value !== "object") {
		return false;
	}
	const candidate = value as SearchResult;
	return (
		isNonEmptyString(candidate.title) &&
		isNonEmptyString(candidate.url) &&
		typeof candidate.snippet === "string"
	);
}

export function isSearchResults(value: unknown): value is SearchResult[] {
	return Array.isArray(value) && value.every(isSearchResult);
}

export function isWindowSearchRequest(
	value: unknown,
): value is { type: "ERAGEAR_REQUEST_SEARCH"; query: string } {
	if (!value || typeof value !== "object") {
		return false;
	}
	const candidate = value as { type?: unknown; query?: unknown };
	return candidate.type === "ERAGEAR_REQUEST_SEARCH" && isNonEmptyString(candidate.query);
}

export function isReadPayload(value: unknown): value is ReadPayload {
	if (!value || typeof value !== "object") {
		return false;
	}
	const candidate = value as ReadPayload;
	return (
		isNonEmptyString(candidate.title) &&
		isNonEmptyString(candidate.url) &&
		isNonEmptyString(candidate.content)
	);
}
