import { useEffect, useState, useSyncExternalStore } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __nehaDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
    __nehaAppInstalled?: boolean;
  }
}

export type InstallPlatform = 'android' | 'ios' | 'windows' | 'desktop';
export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

const POPUP_DISMISSED_KEY = 'neha_pwa_popup_dismissed_v1';
const LEGACY_PERMANENT_DISMISS_KEY = 'neha_pwa_install_dismissed_permanent_v1';

interface PWAStoreState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isPrompting: boolean;
  popupDismissed: boolean;
  platform: InstallPlatform;
  isSecureContext: boolean;
}

function detectPlatform(): InstallPlatform {
  if (typeof window === 'undefined') return 'desktop';
  const ua = window.navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  if (/windows|win32|win64/.test(ua)) return 'windows';
  return 'desktop';
}

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.__nehaAppInstalled === true ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function readPopupDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      localStorage.getItem(POPUP_DISMISSED_KEY) === '1' ||
      localStorage.getItem(LEGACY_PERMANENT_DISMISS_KEY) === '1'
    );
  } catch {
    return false;
  }
}

function persistPopupDismissed(): void {
  try {
    localStorage.setItem(POPUP_DISMISSED_KEY, '1');
  } catch {
    // Ignore storage errors (private browsing / restricted storage)
  }
}

let storeState: PWAStoreState = {
  deferredPrompt:
    typeof window !== 'undefined' ? window.__nehaDeferredInstallPrompt ?? null : null,
  isInstalled: checkStandalone(),
  isPrompting: false,
  popupDismissed: readPopupDismissed(),
  platform: detectPlatform(),
  isSecureContext: typeof window !== 'undefined' ? window.isSecureContext : true,
};

const listeners = new Set<() => void>();
let initialized = false;

function emitChange() {
  listeners.forEach((listener) => listener());
}

function updateStore(partial: Partial<PWAStoreState>) {
  storeState = { ...storeState, ...partial };
  emitChange();
}

function ensureInitialized() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // Pick up any prompt event captured by the inline <head> script prior to hydration
  if (window.__nehaDeferredInstallPrompt && !storeState.deferredPrompt) {
    storeState = {
      ...storeState,
      deferredPrompt: window.__nehaDeferredInstallPrompt,
    };
  }
  if (window.__nehaAppInstalled && !storeState.isInstalled) {
    storeState = {
      ...storeState,
      isInstalled: true,
      deferredPrompt: null,
    };
  }

  const handleBeforeInstallPrompt = (e: Event) => {
    e.preventDefault();
    const promptEvent = e as BeforeInstallPromptEvent;
    window.__nehaDeferredInstallPrompt = promptEvent;
    updateStore({
      deferredPrompt: promptEvent,
      isInstalled: false,
    });
  };

  const handleAppInstalled = () => {
    window.__nehaAppInstalled = true;
    window.__nehaDeferredInstallPrompt = null;
    persistPopupDismissed();
    updateStore({
      isInstalled: true,
      deferredPrompt: null,
      isPrompting: false,
      popupDismissed: true,
    });
  };

  const standaloneQuery = window.matchMedia('(display-mode: standalone)');
  const handleDisplayModeChange = (e: MediaQueryListEvent) => {
    if (e.matches) {
      window.__nehaAppInstalled = true;
      window.__nehaDeferredInstallPrompt = null;
      updateStore({
        isInstalled: true,
        deferredPrompt: null,
        isPrompting: false,
      });
    }
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('appinstalled', handleAppInstalled);
  standaloneQuery.addEventListener?.('change', handleDisplayModeChange);
}

function subscribe(listener: () => void) {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PWAStoreState {
  ensureInitialized();
  return storeState;
}

/**
 * Shared genuine PWA installation trigger used identically by both the top navigation
 * Install App button and the floating install popup.
 */
async function triggerPWAInstall(): Promise<InstallOutcome> {
  ensureInitialized();
  const promptEvent = storeState.deferredPrompt || window.__nehaDeferredInstallPrompt || null;

  if (!promptEvent || storeState.isPrompting) {
    return 'unavailable';
  }

  updateStore({ isPrompting: true });

  try {
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;

    // A BeforeInstallPromptEvent can only be prompted once per W3C spec.
    // Clear it so no button holds a stale reference; the browser will re-fire
    // beforeinstallprompt later if the user declined and eligibility resumes.
    window.__nehaDeferredInstallPrompt = null;

    if (outcome === 'accepted') {
      persistPopupDismissed();
      updateStore({
        isInstalled: true,
        deferredPrompt: null,
        isPrompting: false,
        popupDismissed: true,
      });
      return 'accepted';
    }

    updateStore({
      deferredPrompt: null,
      isPrompting: false,
    });
    return 'dismissed';
  } catch {
    window.__nehaDeferredInstallPrompt = null;
    updateStore({
      deferredPrompt: null,
      isPrompting: false,
    });
    return 'unavailable';
  }
}

function dismissInstallPopup(): void {
  persistPopupDismissed();
  updateStore({ popupDismissed: true });
}

export function usePWAInstall() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return {
    isInstallable: Boolean(snapshot.deferredPrompt) && !snapshot.isInstalled,
    isInstalled: snapshot.isInstalled,
    isPrompting: snapshot.isPrompting,
    popupDismissed: snapshot.popupDismissed,
    isIOS: snapshot.platform === 'ios',
    platform: snapshot.platform,
    isSecureContext: snapshot.isSecureContext,
    install: triggerPWAInstall,
    dismissPopup: dismissInstallPopup,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
