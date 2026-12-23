import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function offlineServiceWorker(): Plugin {
  return {
    name: 'elucchi-offline-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const entryAssets = Object.values(bundle).filter((item) =>
        item.type === 'chunk' ? item.isEntry : item.type === 'asset' && item.fileName.endsWith('.css'),
      ).map((item) => item.fileName);
      const criticalArtwork = Object.keys(bundle).filter((file) =>
        /(?:elucchi-logo|portrait-)[^/]*\.webp$/.test(file),
      );
      const precacheUrls = Array.from(new Set([
        '/',
        '/index.html',
        '/manifest.webmanifest',
        '/icons/elucchi-64.png',
        '/icons/elucchi-192.png',
        '/icons/elucchi-512.png',
        '/icons/elucchi-maskable-512.png',
        '/fonts/fraunces-latin-variable.woff2',
        '/fonts/nunito-latin-variable.woff2',
        ...entryAssets.map((file) => `/${file}`),
        ...criticalArtwork.map((file) => `/${file}`),
      ]));
      const version = Date.now().toString(36);
      const source = `
const CACHE_PREFIX = 'elucchi-shell-';
const CACHE_NAME = CACHE_PREFIX + '${version}';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/index.html')));
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  plugins: [react(), offlineServiceWorker()],
});
