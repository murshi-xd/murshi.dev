export const GOOGLE_TAG_MANAGER_ID = 'GTM-WZH4DKDL';
export const ANALYTICS_CONSENT_STORAGE_KEY = 'murshi.analytics-consent.v1';

export type AnalyticsPreference = 'accepted' | 'rejected';

export function isAnalyticsPreference(value: string | null): value is AnalyticsPreference {
  return value === 'accepted' || value === 'rejected';
}
