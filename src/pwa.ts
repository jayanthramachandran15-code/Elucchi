/** Registers the production service worker when served from HTTPS or localhost. */
export function registerOfflineApp(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  void navigator.serviceWorker.register('/sw.js', {
    scope: '/',
    updateViaCache: 'none',
  }).catch((error: unknown) => {
    console.warn('Elucchi could not register offline support.', error);
  });
}
