import { Readability } from '@mozilla/readability';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import DOMPurify from 'dompurify';

export interface ExtractedContent {
    title: string;
    content: string;
    excerpt: string | null;
    byline: string | null;
    siteName: string | null;
}

export function parseWebpageToMarkdown(document: Document): ExtractedContent {
    // 1. Create a clone of the document to avoid modifying the live page
    // We need to cast to any because Readability expects a specific document shape 
    // but standard DOM Document works fine.
    const clone = document.cloneNode(true) as Document;

    // 2. Use Readability to extract the main content
    const reader = new Readability(clone);
    const article = reader.parse();

    if (!article) {
        throw new Error('Failed to parse article content from this page.');
    }

    // Clean the HTML just in case, though Readability does a good job.
    // Using DOMPurify to ensure no script tags or malicious stuff slips through.
    const cleanHtml = DOMPurify.sanitize(article.content);

    // 3. Configure Turndown Service
    const turndownService = new TurndownService({
        headingStyle: 'atx',
        codeBlockStyle: 'fenced',
        bulletListMarker: '-',
        emDelimiter: '*',
    });

    // Enable GFM (Github Flavored Markdown)
    // @ts-expect-error - turndown plugin types can be tricky
    turndownService.use(gfm);

    // Custom Rules

    // Images: Try to get better src if available (data-src for lazy loading)
    turndownService.addRule('img-cleanup', {
        filter: 'img',
        replacement: (content, node) => {
            const element = node as HTMLImageElement;
            const src = element.getAttribute('data-src') || element.getAttribute('src') || '';
            const alt = element.getAttribute('alt') || '';

            if (!src) return '';

            // Basic markdown image
            return `![${alt}](${src})`;
        }
    });

    // Code Blocks: Improve handling if Readability messed it up
    // (Sometimes Readability strips newlines in <pre> tags). 
    // For now standard turndown behavior + GFM is usually okay, but we can refine if needed.

    // Remove elements that are noise
    turndownService.remove(['style', 'script', 'noscript', 'iframe', 'svg']);

    // 4. Convert to Markdown
    const markdown = turndownService.turndown(cleanHtml);

    return {
        title: article.title,
        content: markdown,
        excerpt: article.excerpt,
        byline: article.byline,
        siteName: article.siteName
    };
}
