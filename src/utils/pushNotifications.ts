import type { PushPermissionState } from '../types.ts';

export function isPushNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getBrowserPushPermission(): PushPermissionState {
  if (!isPushNotificationSupported()) return 'unsupported';
  const perm = window.Notification.permission;
  if (perm === 'granted' || perm === 'denied' || perm === 'default') {
    return perm;
  }
  return 'default';
}

export function isRunningAsInstalledPWA(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

/**
 * Explicitly requests browser / Android PWA notification permission.
 * MUST ONLY be called from an explicit user click (never automatically on page load).
 */
export async function requestExplicitPushPermission(): Promise<PushPermissionState> {
  if (!isPushNotificationSupported()) return 'unsupported';
  try {
    const result = await window.Notification.requestPermission();
    if (result === 'granted' || result === 'denied' || result === 'default') {
      return result;
    }
    return 'default';
  } catch {
    return getBrowserPushPermission();
  }
}

/**
 * Displays a real browser / Android PWA notification using the active Service Worker
 * when available, falling back to the standard Web Notification API.
 */
export async function showBrowserNotification(options: {
  title: string;
  body: string;
  tag?: string;
  url?: string;
}): Promise<{ delivered: boolean; via: 'service_worker' | 'window_notification' | 'none'; reason?: string }> {
  if (!isPushNotificationSupported()) {
    return { delivered: false, via: 'none', reason: 'Notifications are not supported in this browser.' };
  }
  if (window.Notification.permission !== 'granted') {
    return { delivered: false, via: 'none', reason: 'Notification permission has not been granted.' };
  }

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(options.title, {
          body: options.body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: options.tag || 'neha-enterprise-alert',
          data: { url: options.url || '/' },
        });
        return { delivered: true, via: 'service_worker' };
      }
    }

    new window.Notification(options.title, {
      body: options.body,
      icon: '/pwa-192x192.png',
      tag: options.tag || 'neha-enterprise-alert',
    });
    return { delivered: true, via: 'window_notification' };
  } catch (err) {
    return {
      delivered: false,
      via: 'none',
      reason: err instanceof Error ? err.message : 'Unable to display browser notification.',
    };
  }
}
