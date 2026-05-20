import { bootstrapApplication } from '@angular/platform-browser';
import { Capacitor } from '@capacitor/core';
import { appConfig } from './app/app.config';
import { App } from './app/app';

async function resetNativeWebCache(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    }

    if ('caches' in window) {
      const cacheKeys = await caches.keys();
      await Promise.all(cacheKeys.map((key) => caches.delete(key)));
    }
  } catch (error) {
    console.warn('[startup] Unable to clear native web cache:', error);
  }
}

void resetNativeWebCache().finally(() => {
  bootstrapApplication(App, appConfig).catch((err) => console.error(err));
});
