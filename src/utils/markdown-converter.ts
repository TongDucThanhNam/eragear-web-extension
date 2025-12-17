import { Readability } from '@mozilla/readability';
import TurndownService from 'turndown';
// import { gfm } from 'turndown-plugin-gfm';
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

    if (!article.content) {
        throw new Error('Failed to parse article content from this page.');
    }

    // Clean the HTML just in case, though Readability does a good job.
    // Using DOMPurify to ensure no script tags or malicious stuff slips through.
    // 3. Clean the HTML strictly
    // ALLOWED_TAGS: Only keep tags that map to Markdown semantics or structural tables.
    const cleanHtml = DOMPurify.sanitize(article.content, {
        ALLOWED_TAGS: [
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 
            'ul', 'ol', 'li', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del',
            'code', 'pre', 'blockquote', 'img', 
            'table', 'thead', 'tbody', 'tr', 'th', 'td', 
            'hr', 'br', 'div', 'span' // Keep div/span for now, Turndown will unwrap them if they don't match rules
        ],
        ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'colspan', 'rowspan', 'lang'], // Minimal attributes
    });

    // 4. Configure Turndown Service
    const turndownService = new TurndownService({
        headingStyle: 'atx',
        codeBlockStyle: 'fenced',
        bulletListMarker: '-',
        emDelimiter: '*',
        hr: '---',
    });

    // --- Custom Rules ---

    // 1. Images: Filter Base64 & Clean
    turndownService.addRule('img-cleanup', {
        filter: 'img',
        replacement: (content, node) => {
            const element = node as HTMLImageElement;
            const src = element.getAttribute('src') || '';
            const alt = element.getAttribute('alt') || '';

            // Skip Base64 images to save tokens
            if (!src || src.startsWith('data:image/')) return '';

            // Basic markdown image
            return `![${alt}](${src})`;
        }
    });

    // 2. Links: Clean anchors and javascript: links
    turndownService.addRule('link-cleanup', {
        filter: (node) => node.nodeName === 'A' && !!node.getAttribute('href'),
        replacement: (content, node) => {
            const element = node as HTMLAnchorElement;
            const href = element.getAttribute('href');
            
            // Skip internal anchors or JS links
            if (!href || href.startsWith('#') || href.startsWith('javascript:')) {
                return content; // Return just the text content
            }

            return `[${content}](${href})`;
        }
    });

    // 3. Remove Noise Elements
    turndownService.remove(['style', 'script', 'noscript', 'iframe', 'svg', 'form', 'input', 'button', 'select', 'textarea', 'meta', 'link']);
    
    // 4. Tables (Obsidian-like cleanup check)
    // Turndown handles tables well by default, but complex nested tables might break.
    // DOMPurify already cleaned attributes, so standard behavior is usually fine.
    // We explicitly keep table structure.

    // 5. Convert to Markdown
    const markdown = turndownService.turndown(cleanHtml);

    return {
        title: article.title || 'No Title',
        content: markdown,
        excerpt: article.excerpt || 'No Excerpt',
        byline: article.byline || 'No Byline',
        siteName: article.siteName || 'No Site Name'
    };
}
