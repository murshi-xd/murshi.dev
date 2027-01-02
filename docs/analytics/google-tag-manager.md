# Google Tag Manager and GA4 implementation

## Identifier handling

The GTM container identifier is public runtime configuration because the browser must request the container after a visitor accepts analytics. It is not an authentication secret and must never be treated as one. Keep its source-of-truth in the single application configuration constant; do not repeat it in public pages, runbooks, issue descriptions or release notes.

The GA4 Measurement ID belongs in the owner-managed Google Tag Manager workspace. Do not add it to application source, public pages, client bundles, repository documentation or public issue/PR text. Never place Google account credentials, API secrets, access tokens or service-account keys in the repository or browser.

## Website behaviour

- Consent defaults are set synchronously before the application runs.
- `analytics_storage`, `ad_storage`, `ad_user_data` and `ad_personalization` default to denied.
- The GTM script is not requested until the visitor explicitly accepts optional analytics.
- Accepting analytics updates `analytics_storage` to granted, then loads the GTM container.
- Rejecting analytics prevents the container from being loaded on later visits.
- Withdrawing consent after the container has already loaded updates consent to denied and stops the application's manual route page views. A loaded third-party script cannot be reliably unloaded from the current page.
- Advertising consent remains denied in the website integration.
- The choice is saved in local browser storage and can be changed from the Cookie settings control on the cookie notice, which the footer links to.
- App Router path changes emit manual `page_view` events only while the saved preference is accepted.

## Required remote GTM controls

The repository cannot inspect or publish the owner's remote GTM workspace. Before analytics is enabled for public visitors, the owner must:
1. Confirm the container belongs to the intended Murshi.dev account.
2. Configure the GA4 Google tag and its Measurement ID inside GTM; do not copy the Measurement ID into the website.
3. Restrict the container to reviewed GA4 analytics tags. Do not allow arbitrary Custom HTML, advertising, remarketing, heatmap, session-recording or unrelated third-party tags without a separate privacy and security review.
4. Ensure every tag has the appropriate consent checks and does not run while required consent is denied.
5. Configure the GA4 Google tag's initial page view exactly once. Disable browser-history enhanced-measurement page views if manual App Router page views are enabled, to avoid duplicate virtual page views.
6. Use GTM Preview / Tag Assistant and GA4 DebugView to test first visit, accept, reject, route changes, withdrawal and a subsequent reload.
7. Review GA4 data retention, data-sharing settings, data-region options where available, and the applicable Google contractual terms.

The Content Security Policy in `src/lib/security-headers.ts` allows only the Google hosts that GTM, GA4 and GTM preview mode need. A new tag that uses another host will be blocked until that host is reviewed and added.

Do not add a second hard-coded `gtag.js` snippet or a separate analytics plugin. GTM is the single tag-loading mechanism.

## Security and privacy boundary

The website gates the initial GTM request on the visitor's choice. This does not make an unrestricted remote GTM container safe: after acceptance, the container can execute the tags its owner has published. Container access must be limited to trusted maintainers, changes should be reviewed, and its published version must be checked before release. The website cannot remotely audit or guarantee the contents of that container.

Consent UI and Consent Mode are technical controls, not a legal compliance certification. Review the notice against actual tag behaviour and obtain appropriate privacy/legal review before production activation. Do not send personal information, sensitive information or free-text form content in analytics events or URL parameters.
