'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import {
  ANALYTICS_CONSENT_STORAGE_KEY,
  GOOGLE_TAG_MANAGER_ID,
  isAnalyticsPreference,
  type AnalyticsPreference,
} from '@/lib/analytics';

type AnalyticsConsentContextValue = {
  openSettings: () => void;
};

const AnalyticsConsentContext = createContext<AnalyticsConsentContextValue>({
  openSettings: () => {},
});

function updateGoogleConsent(analyticsGranted: boolean) {
  window.gtag?.('consent', 'update', {
    analytics_storage: analyticsGranted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
}

function loadGoogleTagManager() {
  if (document.getElementById('murshi-google-tag-manager')) return;

  const dataLayer = (window.dataLayer ??= []);
  dataLayer.push({
    'gtm.start': Date.now(),
    event: 'gtm.js',
  });

  const script = document.createElement('script');
  script.id = 'murshi-google-tag-manager';
  script.async = true;
  script.dataset.murshiGtm = 'true';
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_MANAGER_ID}`;
  document.head.appendChild(script);
}

export function AnalyticsConsentProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [preference, setPreference] = useState<AnalyticsPreference | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const previousPathname = useRef<string | null>(null);

  useEffect(() => {
    let storedPreference: AnalyticsPreference | null = null;

    try {
      const storedValue = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
      if (isAnalyticsPreference(storedValue)) {
        storedPreference = storedValue;
        updateGoogleConsent(storedValue === 'accepted');
        if (storedValue === 'accepted') loadGoogleTagManager();
      }
    } catch {
      // If browser storage is unavailable, keep analytics disabled and ask on this visit.
    }

    const readyTimer = window.setTimeout(() => {
      setPreference(storedPreference);
      setIsPanelOpen(storedPreference === null);
      setIsReady(true);
    }, 0);

    return () => window.clearTimeout(readyTimer);
  }, []);

  useEffect(() => {
    if (previousPathname.current === null) {
      previousPathname.current = pathname;
      return;
    }

    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;

    if (preference !== 'accepted') return;

    window.gtag?.('event', 'page_view', {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, preference]);

  const choosePreference = useCallback((nextPreference: AnalyticsPreference) => {
    try {
      window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, nextPreference);
    } catch {
      // The choice still applies to the current page when storage is unavailable.
    }

    setPreference(nextPreference);
    updateGoogleConsent(nextPreference === 'accepted');

    if (nextPreference === 'accepted') loadGoogleTagManager();
    setIsPanelOpen(false);
  }, []);

  const openSettings = useCallback(() => setIsPanelOpen(true), []);
  const contextValue = useMemo(() => ({ openSettings }), [openSettings]);

  return (
    <AnalyticsConsentContext.Provider value={contextValue}>
      {children}
      {isReady && isPanelOpen ? (
        <section
          className="analytics-consent"
          role="region"
          aria-labelledby="analytics-consent-title"
          aria-describedby="analytics-consent-description"
        >
          <div className="analytics-consent-inner">
            <div className="analytics-consent-copy">
              <p className="analytics-consent-eyebrow">Privacy preferences</p>
              <h2 id="analytics-consent-title">Choose optional analytics</h2>
              <p id="analytics-consent-description">
                We use Google Analytics to understand aggregate visits and improve Murshi.dev. The
                Google Tag Manager container is not requested until you accept optional analytics.
                You can change your choice later on the Cookies page, linked in the footer.
              </p>
              {preference ? (
                <p className="analytics-consent-current">
                  Current choice:{' '}
                  {preference === 'accepted' ? 'analytics accepted' : 'analytics rejected'}.
                </p>
              ) : null}
              <a href="/cookies" className="analytics-consent-notice">
                Read the cookie notice
              </a>
            </div>
            <div className="analytics-consent-actions">
              <button
                type="button"
                className="brand-button brand-button--secondary"
                onClick={() => choosePreference('rejected')}
              >
                Reject analytics
              </button>
              <button
                type="button"
                className="brand-button brand-button--secondary"
                onClick={() => choosePreference('accepted')}
              >
                Accept analytics
              </button>
              {preference ? (
                <button
                  type="button"
                  className="analytics-consent-close"
                  onClick={() => setIsPanelOpen(false)}
                >
                  Close
                </button>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
    </AnalyticsConsentContext.Provider>
  );
}

export function useAnalyticsConsent() {
  return useContext(AnalyticsConsentContext);
}
