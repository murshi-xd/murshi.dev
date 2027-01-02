'use client';

import { useAnalyticsConsent } from './AnalyticsConsentProvider';

export function CookieSettingsButton({ className }: { className?: string }) {
  const { openSettings } = useAnalyticsConsent();

  return (
    <button type="button" className={className} onClick={openSettings}>
      Cookie settings
    </button>
  );
}
