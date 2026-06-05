import { describe, it, expect } from 'vitest';
import {
  isNonEmptyString,
  parseTags,
  buildReadPayload,
  isSearchResult,
  isSearchResults,
  isWindowSearchRequest,
  isReadPayload,
} from '@/utils/extension-protocol';

describe('extension-protocol', () => {
  describe('isNonEmptyString', () => {
    it('returns true for non-empty strings', () => {
      expect(isNonEmptyString('hello')).toBe(true);
      expect(isNonEmptyString(' a ')).toBe(true);
    });

    it('returns false for empty strings', () => {
      expect(isNonEmptyString('')).toBe(false);
      expect(isNonEmptyString('   ')).toBe(false);
    });

    it('returns false for non-strings', () => {
      expect(isNonEmptyString(null)).toBe(false);
      expect(isNonEmptyString(undefined)).toBe(false);
      expect(isNonEmptyString(123)).toBe(false);
      expect(isNonEmptyString({})).toBe(false);
    });
  });

  describe('parseTags', () => {
    it('parses comma-separated tags', () => {
      expect(parseTags('a,b,c')).toEqual(['a', 'b', 'c']);
    });

    it('trims whitespace', () => {
      expect(parseTags(' a , b , c ')).toEqual(['a', 'b', 'c']);
    });

    it('filters empty tags', () => {
      expect(parseTags('a,,b')).toEqual(['a', 'b']);
    });

    it('returns default tags for empty input', () => {
      expect(parseTags('')).toEqual(['clippings']);
      expect(parseTags('   ')).toEqual(['clippings']);
    });
  });

  describe('buildReadPayload', () => {
    const validMetadata = {
      title: 'Test Title',
      url: 'https://example.com',
      author: 'Author Name',
      published: '2026-01-01',
      created: '2026-01-02',
      description: 'A description',
      tags: 'tag1,tag2',
      siteName: 'Example',
    };

    it('builds valid payload with all fields', () => {
      const result = buildReadPayload(validMetadata, 'Article content here');
      expect(result).not.toBeNull();
      expect(result?.title).toBe('Test Title');
      expect(result?.url).toBe('https://example.com');
      expect(result?.tags).toEqual(['tag1', 'tag2']);
      expect(result?.content).toBe('Article content here');
    });

    it('returns null when title is missing', () => {
      const result = buildReadPayload({ ...validMetadata, title: '' }, 'content');
      expect(result).toBeNull();
    });

    it('returns null when url is missing', () => {
      const result = buildReadPayload({ ...validMetadata, url: '  ' }, 'content');
      expect(result).toBeNull();
    });

    it('returns null when content is missing', () => {
      const result = buildReadPayload(validMetadata, '');
      expect(result).toBeNull();
    });
  });

  describe('isSearchResult', () => {
    it('validates correct search result', () => {
      const result = { title: 'Test', url: 'https://example.com', snippet: 'A snippet' };
      expect(isSearchResult(result)).toBe(true);
    });

    it('rejects missing title', () => {
      const result = { url: 'https://example.com', snippet: 'A snippet' };
      expect(isSearchResult(result)).toBe(false);
    });

    it('rejects missing url', () => {
      const result = { title: 'Test', snippet: 'A snippet' };
      expect(isSearchResult(result)).toBe(false);
    });

    it('rejects non-object', () => {
      expect(isSearchResult(null)).toBe(false);
      expect(isSearchResult('string')).toBe(false);
    });
  });

  describe('isSearchResults', () => {
    it('validates array of search results', () => {
      const results = [
        { title: 'Test1', url: 'https://example.com/1', snippet: 'Snippet 1' },
        { title: 'Test2', url: 'https://example.com/2', snippet: 'Snippet 2' },
      ];
      expect(isSearchResults(results)).toBe(true);
    });

    it('rejects array with invalid items', () => {
      const results = [
        { title: 'Test1', url: 'https://example.com/1', snippet: 'Snippet 1' },
        { title: '', url: 'https://example.com/2', snippet: 'Snippet 2' },
      ];
      expect(isSearchResults(results)).toBe(false);
    });

    it('rejects non-array', () => {
      expect(isSearchResults(null)).toBe(false);
      expect(isSearchResults({})).toBe(false);
    });
  });

  describe('isWindowSearchRequest', () => {
    it('validates window search request', () => {
      const msg = { type: 'ERAGEAR_REQUEST_SEARCH', query: 'test query' };
      expect(isWindowSearchRequest(msg)).toBe(true);
    });

    it('rejects wrong type', () => {
      const msg = { type: 'OTHER_TYPE', query: 'test' };
      expect(isWindowSearchRequest(msg)).toBe(false);
    });

    it('rejects missing query', () => {
      const msg = { type: 'ERAGEAR_REQUEST_SEARCH' };
      expect(isWindowSearchRequest(msg)).toBe(false);
    });

    it('rejects empty query', () => {
      const msg = { type: 'ERAGEAR_REQUEST_SEARCH', query: '' };
      expect(isWindowSearchRequest(msg)).toBe(false);
    });
  });

  describe('isReadPayload', () => {
    it('validates correct read payload', () => {
      const payload = {
        title: 'Title',
        url: 'https://example.com',
        content: 'Article content',
      };
      expect(isReadPayload(payload)).toBe(true);
    });

    it('rejects missing required fields', () => {
      expect(isReadPayload({ title: 'Title', url: 'https://example.com' })).toBe(false);
      expect(isReadPayload({ url: 'https://example.com', content: 'content' })).toBe(false);
    });
  });
});
