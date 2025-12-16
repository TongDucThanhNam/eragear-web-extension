import { useState, useEffect } from 'react';
import { browser } from 'wxt/browser';
import './App.css';
import { GoogleSearchMode } from '@/components/GoogleSearchMode';
import { ClipperMode } from '@/components/ClipperMode';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [metadata, setMetadata] = useState<any>({});
  const [markdownBody, setMarkdownBody] = useState('');
  const [targetTabId, setTargetTabId] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'success' | 'copied' | 'error'>('idle');
  const [showProperties, setShowProperties] = useState(true);

  // New State for Search Mode
  const [currentUrl, setCurrentUrl] = useState('');
  const isGoogleSearch = currentUrl.includes('google.com/search') || currentUrl.includes('google.com.vn/search');

  // Initialize: Trigger Extraction via Content Script
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        // 1. Check Connection to Main App
        const eragearTabs = await browser.tabs.query({ url: ['*://*.eragear.app/*', '*://localhost/*'] });
        setTargetTabId(eragearTabs[0]?.id || null);

        // 2. Identify Current Active Tab
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (!tab?.id) return;
        setCurrentUrl(tab.url || '');

        const isGoogle = (tab.url || '').includes('google.com/search') || (tab.url || '').includes('google.com.vn/search');

        // 3. Request Extraction (ONLY IF NOT GOOGLE SEARCH)
        if (!isGoogle) {
          // We send a message to the content script we injected
          const response: any = await browser.tabs.sendMessage(tab.id, { type: 'CMD_EXTRACT_CONTENT' });

          if (response && response.success) {
            const data = response.data;
            setMetadata({
              title: data.title,
              url: tab.url, // Browser tab URL is reliable
              author: data.byline || '',
              published: new Date().toISOString().split('T')[0], // Fallback if not parsed
              created: new Date().toISOString().split('T')[0],
              description: data.excerpt || '',
              tags: 'clippings',
              siteName: data.siteName || ''
            });

            setMarkdownBody(data.content);
          } else {
            console.error("Extraction failed or denied", response?.error);
          }
        }

      } catch (e) {
        console.error("Failed to communicate with content script:", e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const getFullMarkdown = () => {
    const frontmatter = [
      '---',
      `title: "${(metadata.title || '').replace(/"/g, '\\"')}"`,
      `source: "${metadata.url}"`,
      `author: "${(metadata.author || '').replace(/"/g, '\\"')}"`,
      `published: "${metadata.published}"`,
      `created: "${metadata.created}"`,
      `description: "${(metadata.description || '').replace(/"/g, '\\"').substring(0, 200)}..."`,
      `tags: [${metadata.tags}]`,
      '---'
    ].join('\n');
    return `${frontmatter}\n\n${markdownBody}`;
  };

  const handleAction = async (type: 'COPY' | 'SEND') => {
    const payload = getFullMarkdown();

    if (type === 'COPY') {
      await navigator.clipboard.writeText(payload);
      setStatus('copied');
    } else if (type === 'SEND' && targetTabId) {
      // Send Raw Object, not just MD string, for better AI processing? 
      // Previous logic sent an object. Let's stick to object for Bridge.
      await browser.tabs.sendMessage(targetTabId, {
        type: 'ERAGEAR_RECEIVE_READ',
        data: { ...metadata, content: markdownBody, excerpt: metadata.description }
      });
      setStatus('success');
    }
    setTimeout(() => setStatus('idle'), 2000);
  };

  const handleSendSearch = async () => {
    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id || !targetTabId) return;

      // Trigger scrape in google.content.ts
      const results = await browser.tabs.sendMessage(tab.id, { type: 'CMD_SCRAPE_GOOGLE' });

      console.log("Got results from google", results);

      // Send to Eragear
      await browser.tabs.sendMessage(targetTabId, {
        type: 'ERAGEAR_RECEIVE_SEARCH',
        data: results
      });
      setStatus('success');
      setTimeout(() => window.close(), 1000);
    } catch (e) {
      console.error("Failed to send search results", e);
      setStatus('error');
    }
  };

  // --- RENDER ---
  // MODE 1: Google Search
  if (isGoogleSearch) {
    return (
      <GoogleSearchMode
        status={status}
        targetTabId={targetTabId}
        onSend={handleSendSearch}
      />
    );
  }

  // MODE 2: Standard Clipper (Article)
  return (
    <ClipperMode
      loading={loading}
      metadata={metadata}
      setMetadata={setMetadata}
      markdownBody={markdownBody}
      setMarkdownBody={setMarkdownBody}
      showProperties={showProperties}
      setShowProperties={setShowProperties}
      targetTabId={targetTabId}
      status={status}
      onAction={handleAction}
    />
  );
}
