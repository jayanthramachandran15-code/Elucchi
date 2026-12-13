import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

/**
 * Configures the Android status bar to match Elucchi's warm cream palette
 * without overlapping the sticky mobile top bar.
 */
export async function configureAndroidStatusBar(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    return;
  }

  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#faf3e3' });
    await StatusBar.setStyle({ style: Style.Light });
  } catch {
    // Ignore if platform plugin is unavailable in a preview environment
  }
}

export function exitAndroidApp(): void {
  if (Capacitor.isNativePlatform()) {
    void CapApp.exitApp();
  }
}

/**
 * Registers native Android hardware back-button and app-resume handlers.
 * Returns a cleanup callback for React effect teardown.
 */
export function registerAndroidLifecycleHandlers(options: {
  onBackPress: () => void;
  onResume: () => void;
}): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  const backHandlePromise = CapApp.addListener('backButton', () => {
    options.onBackPress();
  });

  const stateHandlePromise = CapApp.addListener('appStateChange', ({ isActive }) => {
    if (isActive) {
      options.onResume();
    }
  });

  return () => {
    void backHandlePromise.then((handle) => handle.remove());
    void stateHandlePromise.then((handle) => handle.remove());
  };
}
