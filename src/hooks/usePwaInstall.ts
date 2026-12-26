import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export type PwaPlatform = 'ios' | 'android' | 'desktop';

function detectPlatform(): { platform: PwaPlatform; isIosNonSafari: boolean } {
  if (typeof navigator === 'undefined') {
    return { platform: 'desktop', isIosNonSafari: false };
  }

  const ua = navigator.userAgent || '';
  const isTouchMac =
    /Macintosh/i.test(ua) &&
    typeof navigator.maxTouchPoints === 'number' &&
    navigator.maxTouchPoints > 1;
  const isIos = /iPhone|iPad|iPod/i.test(ua) || isTouchMac;

  if (isIos) {
    // Non-Safari browsers on iOS (Chrome, Firefox, Edge, Opera, in-app WebViews like WhatsApp/Instagram)
    const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|FBAN|FBAV|Instagram|WhatsApp/i.test(ua);
    return { platform: 'ios', isIosNonSafari: isOtherIosBrowser };
  }

  if (/Android/i.test(ua)) {
    return { platform: 'android', isIosNonSafari: false };
  }

  return { platform: 'desktop', isIosNonSafari: false };
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const matchMediaStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = Boolean((navigator as { standalone?: boolean }).standalone);
  return matchMediaStandalone || iosStandalone;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectStandalone());
  const [{ platform, isIosNonSafari }] = useState(() => detectPlatform());

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const triggerNativeInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      return outcome;
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt]);

  return {
    isInstalled,
    canNativeInstall: deferredPrompt !== null,
    platform,
    isIosNonSafari,
    triggerNativeInstall,
  };
}
