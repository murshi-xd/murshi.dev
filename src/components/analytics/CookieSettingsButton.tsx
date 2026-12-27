'use client';

import { useAnalyticsConsent } from './AnalyticsConsentProvider';

export function CookieSettingsButton() {
  const { openSettings } = useAnalyticsConsent();

  return (
    <button type="button" className="site-footer-cookie-settings" onClick={openSettings}>
      Cookie settings
    </button>
  );
}
