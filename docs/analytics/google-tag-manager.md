# Google Tag Manager and GA4 implementation

## Website identifiers

- Google Tag Manager container: `GTM-WZH4DKDL`
- Google Analytics 4 Measurement ID: `G-ES8BYPYVET`

## Website behaviour

- The page sets Google Consent Mode defaults synchronously before the React application runs.
- `analytics_storage`, `ad_storage`, `ad_user_data` and `ad_personalization` default to denied.
- GTM is not requested until the visitor accepts analytics.
- Accepting analytics updates `analytics_storage` to granted, then loads the GTM container.
- Rejecting or withdrawing analytics updates `analytics_storage` to denied.
- Advertising consent remains denied; no advertising tag is part of the approved website setup.
- The choice is saved in local browser storage and can be changed from the footer's Cookie settings control.
- App Router path changes emit GA4 `page_view` events after analytics has been accepted.

## Required remote GTM setup

The repository does not have access to the owner's Google Tag Manager workspace. Before expecting GA4 data:
1. Open GTM container `GTM-WZH4DKDL`.
2. Confirm there is exactly one Google tag for GA4 with destination `G-ES8BYPYVET`.
3. Set it to fire on All Pages and retain the `analytics_storage` consent requirement.
4. Do not add advertising, remarketing, heatmap, session-recording or unrelated third-party tags without a separate review.
5. Disable GA4 enhanced-measurement page-view tracking based on browser history because the site emits manual page views for Next.js client-side route changes. Keep the Google tag's initial page view enabled.
6. Use GTM Preview / Tag Assistant and GA4 DebugView to check the initial page view, subsequent route changes, rejected consent and consent withdrawal.

Do not add a second hard-coded `gtag.js` snippet or a separate Analytics plugin to the website. GTM is the single tag-loading mechanism.

## Privacy and UK consent posture

The website uses opt-in analytics consent as a conservative default. It does not rely on the PECR statistical-purposes exception. Keep an accessible reject option, explain the purpose and provider in the cookie notice, and make withdrawal as easy as acceptance. Review the GA4 property data retention, data-sharing and Google contractual settings before activating the property for real visitors.
