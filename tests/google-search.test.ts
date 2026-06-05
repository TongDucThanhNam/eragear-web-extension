import { describe, it, expect } from 'vitest';
import { scrapeGoogleResults } from '@/utils/google-search';
import type { SearchResult } from '@/utils/extension-protocol';

// Minimal DOM builder for testing
function createMockDocument(html: string): Document {
  const parser = new DOMParser();
  return parser.parseFromString(html, 'text/html');
}

describe('google-search', () => {
  describe('scrapeGoogleResults', () => {
    it('returns empty array when no results', () => {
      const doc = createMockDocument('<html><body></body></html>');
      const results = scrapeGoogleResults(doc, 10);
      expect(results).toEqual([]);
    });

    it('extracts standard search results', () => {
      const doc = createMockDocument(`
        <html>
          <body>
            <div class="g">
              <h3><a href="https://example.com">Example Title</a></h3>
              <div style="-webkit-line-clamp:2">Example snippet text</div>
            </div>
          </body>
        </html>
      `);
      const results = scrapeGoogleResults(doc, 10);
      expect(results.length).toBeGreaterThanOrEqual(1);
      expect(results[0].title).toBe('Example Title');
      expect(results[0].url).toBe('https://example.com');
    });

    it('handles /url?q= redirects', () => {
      const doc = createMockDocument(`
        <html>
          <body>
            <div class="g">
              <h3><a href="/url?q=https://target.com&sa=abc">Redirected</a></h3>
              <div style="-webkit-line-clamp:2">Snippet</div>
            </div>
          </body>
        </html>
      `);
      const results = scrapeGoogleResults(doc, 10);
      expect(results[0].url).toBe('https://target.com');
    });

    it('deduplicates by URL', () => {
      const doc = createMockDocument(`
        <html>
          <body>
            <div class="g">
              <h3><a href="https://example.com">Title 1</a></h3>
              <div style="-webkit-line-clamp:2">Snippet 1</div>
            </div>
            <div class="g">
              <h3><a href="https://example.com">Title 2</a></h3>
              <div style="-webkit-line-clamp:2">Snippet 2</div>
            </div>
          </body>
        </html>
      `);
      const results = scrapeGoogleResults(doc, 10);
      expect(results.filter(r => r.url === 'https://example.com').length).toBe(1);
    });

    it('respects limit parameter', () => {
      const doc = createMockDocument(`
        <html>
          <body>
            ${Array.from({ length: 15 }, (_, i) => `
              <div class="g">
                <h3><a href="https://example.com/${i}">Title ${i}</a></h3>
                <div style="-webkit-line-clamp:2">Snippet ${i}</div>
              </div>
            `).join('')}
          </body>
        </html>
      `);
      const results = scrapeGoogleResults(doc, 5);
      expect(results.length).toBeLessThanOrEqual(5);
    });

    it('skips results without titles', () => {
      const doc = createMockDocument(`
        <html>
          <body>
            <div class="g">
              <a href="https://example.com">No title here</a>
              <div style="-webkit-line-clamp:2">Snippet</div>
            </div>
          </body>
        </html>
      `);
      const results = scrapeGoogleResults(doc, 10);
      expect(results.every(r => r.title !== 'No title here')).toBe(true);
    });
  });
});
