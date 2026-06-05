# Web App Integration Instructions

Since I cannot directly edit your Web App codebase, here are the files you need to create/update in your Next.js application to integrate with the updated Extension.

## 1. Create Hook: `useExtensionListener.ts`

This hook listens for messages sent by the Extension Bridge.

```typescript
// apps/web/src/hooks/useExtensionListener.ts
import { useEffect, useState } from 'react';

export type SearchResult = { title: string; url: string; snippet: string };
export type ReadPayload = {
  title: string;
  url: string;
  content: string;
  excerpt: string;
  author: string;
  published: string;
  created: string;
  description: string;
  tags: string[];
  siteName: string;
};

export type ExtensionMessage =
  | { type: 'ERAGEAR_RECEIVE_SEARCH'; data: SearchResult[] }
  | { type: 'ERAGEAR_RECEIVE_READ'; data: ReadPayload };

export const useExtensionListener = () => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [collectedPages, setCollectedPages] = useState<ReadPayload[]>([]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== window || event.origin !== window.location.origin) return;
      const message = event.data as ExtensionMessage;

      if (message.type === 'ERAGEAR_RECEIVE_SEARCH') {
        setSearchResults(message.data);
        return;
      }

      if (message.type === 'ERAGEAR_RECEIVE_READ') {
        setCollectedPages(prev => {
          if (prev.find(p => p.url === message.data.url)) return prev;
          return [...prev, message.data];
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return { searchResults, collectedPages };
};
```

## 2. Create Component: `SearchToolCard.tsx`

Use this component to display the "Human-in-the-loop" UI when the AI requests a search.

```tsx
// apps/web/src/components/chat/tools/SearchToolCard.tsx
import { useState } from 'react';
import { useExtensionListener } from '@/hooks/useExtensionListener';

export function SearchToolCard({ query, onContinue }: { query: string, onContinue: (context: string) => void }) {
  const { searchResults, collectedPages } = useExtensionListener();
  
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&utm_source=eragear.app`;

  return (
    <div className="border p-4 bg-white shadow-sm space-y-4">
      {/* Step 1: Search Instruction */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-100 text-blue-600 p-2 ">🔍</div>
          <div>
            <h3 className="font-bold text-sm">Action Required: Search "{query}"</h3>
            <p className="text-xs text-gray-500">Please search and select relevant pages.</p>
          </div>
        </div>
        <a 
          href={searchUrl} 
          target="_blank" 
          rel="noreferrer"
          className="bg-blue-600 text-white text-xs px-3 py-2  hover:bg-blue-700"
        >
          Open Google Search ↗
        </a>
      </div>

      {/* Step 2: Display Results from Extension */}
      {searchResults.length > 0 && (
        <div className="space-y-2 border-t pt-3">
          <p className="text-xs font-semibold text-gray-600">Results from Extension:</p>
          <div className="grid gap-2 max-h-60 overflow-y-auto">
            {searchResults.map((result, idx) => (
              <div key={idx} className="p-2 border  hover:bg-gray-50 flex justify-between items-center group">
                <div className="flex-1 min-w-0">
                  <a href={result.url} target="_blank" className="text-sm font-medium text-blue-600 truncate block hover:underline">
                    {result.title}
                  </a>
                  <p className="text-xs text-gray-400 truncate">{result.snippet}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Staging Area (Collected Pages) */}
      {collectedPages.length > 0 && (
        <div className="space-y-2 border-t pt-3 bg-green-50/50 p-2">
          <div className="flex justify-between items-center">
            <p className="text-xs font-semibold text-green-700">Collected Pages ({collectedPages.length})</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {collectedPages.map((page, idx) => (
              <div key={idx} className="flex items-center gap-1 bg-white border px-2 py-1 shadow-sm">
                <span className="text-xs max-w-[150px] truncate" title={page.title}>{page.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 4: Complete */}
      <button 
        onClick={() => onContinue(JSON.stringify(collectedPages))}
        disabled={collectedPages.length === 0}
        className="w-full bg-black text-white py-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {collectedPages.length === 0 ? "Collect at least 1 page..." : "✅ Finish & Reply"}
      </button>
    </div>
  );
}
```

## Optional: Trigger Search via Extension

If you want the extension to open the search tab for you, emit a message:

```typescript
window.postMessage(
  { type: 'ERAGEAR_REQUEST_SEARCH', query },
  window.location.origin,
);
```
