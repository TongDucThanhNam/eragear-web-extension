import DOMPurify from "dompurify";
import TurndownService from "turndown";
import { gfm } from '@joplin/turndown-plugin-gfm';
import * as prettier from "prettier/standalone";
import * as parserMarkdown from "prettier/plugins/markdown";

export interface ExtractedContent {
	title: string;
	content: string;
	excerpt: string | null;
	byline: string | null;
	siteName: string | null;
	tags: string[];
}


function getElementHTML(element: Element): string {
	const serializer = new XMLSerializer();
	let result = '';
	Array.from(element.childNodes).forEach(node => {
		if (node.nodeType === Node.ELEMENT_NODE) {
			result += serializer.serializeToString(node);
		} else if (node.nodeType === Node.TEXT_NODE) {
			result += node.textContent;
		}
	});
	return result;
}

export async function parseWebpageToMarkdown(document: Document): Promise<ExtractedContent> {
	// 1. Extract metadata manually
	const title =
		document.title ||
		document.querySelector('meta[property="og:title"]')?.getAttribute("content") ||
		document.querySelector("h1")?.textContent?.trim() ||
		"No Title";

	const siteName =
		document.querySelector('meta[property="og:site_name"]')?.getAttribute("content") ||
		document.querySelector('meta[name="application-name"]')?.getAttribute("content") ||
		null;

	const excerpt =
		document.querySelector('meta[name="description"]')?.getAttribute("content") ||
		document.querySelector('meta[property="og:description"]')?.getAttribute("content") ||
		null;

	const byline =
		document.querySelector('meta[name="author"]')?.getAttribute("content") ||
		document.querySelector('meta[property="article:author"]')?.getAttribute("content") ||
		null;

	// 2. Select the most relevant content container
	// Priority: <article> -> <main> -> #content -> body
	const contentElement =
		document.querySelector("article") ||
		document.querySelector("main") ||
		document.getElementById("content") ||
		document.body;

	// Clone the element to avoid modifying the live DOM (though we selected it, it might refer to live nodes)
	// If we selected document.body, we definitely want a clone.
	const clone = contentElement.cloneNode(true) as Element;
	cleanNode(clone);
	const rawHtml = clone.innerHTML;

	// 3. Clean the HTML strictly using rawHtml
	const cleanHtml = DOMPurify.sanitize(rawHtml, {
		ALLOWED_TAGS: [
			"h1",
			"h2",
			"h3",
			"h4",
			"h5",
			"h6",
			"p",
			"a",
			"ul",
			"ol",
			"li",
			"b",
			"strong",
			"i",
			"em",
			"u",
			"s",
			"strike",
			"del",
			"code",
			"pre",
			"blockquote",
			"img",
			"table",
			"thead",
			"tbody",
			"tr",
			"th",
			"td",
			"hr",
			"br",
			"div",
			"span",
		],
		ALLOWED_ATTR: ["href", "src", "alt", "title", "colspan", "rowspan", "lang"],
	});

	// 4. Configure Turndown Service
	const turndownService = new TurndownService({
		headingStyle: "atx",
		codeBlockStyle: "fenced",
		bulletListMarker: "-",
		emDelimiter: "*",
		hr: "---",
		preformattedCode: true,
	});

	// Enable GFM (GitHub Flavored Markdown)
	turndownService.use(gfm);

	// 1. Images: Filter Base64 & Clean
	turndownService.addRule("img-cleanup", {
		filter: "img",
		replacement: (content, node) => {
			const element = node as HTMLImageElement;
			const src = element.getAttribute("src") || "";
			const alt = element.getAttribute("alt") || "";

			if (!src || src.startsWith("data:image/")) return "";

			return `![${alt}](${src})`;
		},
	});

	// 2. Links: Clean anchors and javascript: links
	turndownService.addRule("link-cleanup", {
		filter: (node) => node.nodeName === "A" && !!node.getAttribute("href"),
		replacement: (content, node) => {
			const element = node as HTMLAnchorElement;
			const href = element.getAttribute("href");

			if (!href || href.startsWith("#") || href.startsWith("javascript:")) {
				return content;
			}

			return `[${content}](${href})`;
		},
	});

	// 3. Remove Noise Elements
	turndownService.remove([
		"style",
		"script",
		"noscript",
		"iframe",
		"form",
		"input",
		"button",
		"select",
		"textarea",
		"meta",
		"link",
	]);

	// 4. Convert to Markdown
	const rawMarkdown = turndownService.turndown(cleanHtml);

	// 5. Format with Prettier
	let formattedMarkdown = rawMarkdown;
	try {
		formattedMarkdown = await prettier.format(rawMarkdown, {
			parser: "markdown",
			plugins: [parserMarkdown],
			// 1. Pro for AI: Keep paragraphs on single lines. 
			// Easier for semantic chunking, regex, and saves tokens (no arbitrary \n).
			proseWrap: "never", 
			printWidth: 80,      // Still useful for lists/tables
			tabWidth: 2,
			singleQuote: true,
			// 2. Performance: Don't try to format code blocks (we lack other plugins)
			embeddedLanguageFormatting: "off",
			arrowParens: "avoid",
			endOfLine: "lf",
		});
	} catch (e) {
		console.warn("Prettier formatting failed, falling back to raw markdown", e);
	}

	// 6. Extract tags from page metadata
	const tags = extractTagsFromMetadata(document);

	return {
		title,
		content: formattedMarkdown,
		excerpt: excerpt || "No Excerpt",
		byline: byline || "No Byline",
		siteName: siteName || "No Site Name",
		tags,
	};
}

function cleanNode(node: Element): void {
	// 1. Remove specific tags
	const tagsToRemove = [
		"header",
		"footer",
		"nav",
		"aside",
		"script",
		"style",
		"noscript",
		"iframe",
		"object",
		"embed",
		"form",
		"svg", // Icons often add noise
	];
	tagsToRemove.forEach((tag) => {
		const elements = node.querySelectorAll(tag);
		elements.forEach((el) => el.remove());
	});

	// 2. Remove by Class/ID patterns
	const noiseSelectors = [
		'[class*="sidebar"]',
		'[id*="sidebar"]',
		'[class*="header"]',
		'[id*="header"]',
		'[class*="footer"]',
		'[id*="footer"]',
		'[class*="advertisement"]',
		'[id*="advertisement"]',
		'[class*="ads"]',
		'[class*="menu"]',
		'[id*="menu"]',
		'[class*="social"]',
		'[class*="share"]',
		'[class*="cookie"]',
		'[class*="popup"]',
		'[class*="widget"]',
		".hidden",
		'[aria-hidden="true"]',
	];

	noiseSelectors.forEach((selector) => {
		try {
			const elements = node.querySelectorAll(selector);
			elements.forEach((el) => el.remove());
		} catch (e) {
			// Ignore invalid selector errors if any
			console.warn("Invalid selector in cleanNode:", selector);
		}
	});
}

function extractTagsFromMetadata(document: Document): string[] {
	// Get og:type as the primary tag
	const ogType = document
		.querySelector('meta[property="og:type"]')
		?.getAttribute("content");

	if (ogType) {
		return [ogType];
	}

	return ["website"];
}
