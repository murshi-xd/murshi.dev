import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AnalyticsConsentProvider } from '@/components/analytics/AnalyticsConsentProvider';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';
import { ANALYTICS_CONSENT_STORAGE_KEY } from '@/lib/analytics';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('Analytics consent', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.dataLayer = [];
    window.gtag = vi.fn();
    document.getElementById('murshi-google-tag-manager')?.remove();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    document.getElementById('murshi-google-tag-manager')?.remove();
  });

  it('defaults to no analytics and does not load Google Tag Manager before a choice', async () => {
    render(<AnalyticsConsentProvider><div>Page content</div></AnalyticsConsentProvider>);

    expect(await screen.findByRole('heading', { name: 'Choose optional analytics' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reject analytics' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept analytics' })).toBeInTheDocument();
    expect(document.getElementById('murshi-google-tag-manager')).toBeNull();
  });

  it('loads the GTM container only after analytics is accepted', async () => {
    render(<AnalyticsConsentProvider><div>Page content</div></AnalyticsConsentProvider>);

    await screen.findByRole('heading', { name: 'Choose optional analytics' });
    fireEvent.click(screen.getByRole('button', { name: 'Accept analytics' }));

    await waitFor(() => {
      expect(window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY)).toBe('accepted');
      expect(document.getElementById('murshi-google-tag-manager')).toHaveAttribute(
        'src',
        'https://www.googletagmanager.com/gtm.js?id=GTM-WZH4DKDL',
      );
    });
    expect(window.gtag).toHaveBeenCalledWith('consent', 'update', expect.objectContaining({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    }));
  });

  it('does not load GTM when analytics is rejected and saves the preference', async () => {
    render(<AnalyticsConsentProvider><div>Page content</div></AnalyticsConsentProvider>);

    await screen.findByRole('heading', { name: 'Choose optional analytics' });
    fireEvent.click(screen.getByRole('button', { name: 'Reject analytics' }));

    await waitFor(() => expect(window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY)).toBe('rejected'));
    expect(document.getElementById('murshi-google-tag-manager')).toBeNull();
    expect(window.gtag).toHaveBeenCalledWith('consent', 'update', expect.objectContaining({ analytics_storage: 'denied' }));
  });

  it('reopens preferences from the footer settings control', async () => {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, 'rejected');

    render(
      <AnalyticsConsentProvider>
        <CookieSettingsButton />
      </AnalyticsConsentProvider>,
    );

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Choose optional analytics' })).not.toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Cookie settings' }));
    expect(screen.getByRole('heading', { name: 'Choose optional analytics' })).toBeInTheDocument();
  });
});
