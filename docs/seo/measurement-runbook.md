# Search performance and analytics runbook

## Google Search Console

1. Add a Domain property for murshi.dev.
2. Verify ownership using a DNS TXT record at the domain registrar.
3. Submit the XML sitemap at https://murshi.dev/sitemap.xml.
4. Inspect representative canonical pages and request indexing where appropriate.
5. Monitor Page Indexing, Sitemaps, Core Web Vitals and Search results.
6. Segment reporting into branded and non-branded queries. Review impressions, clicks, CTR, average position and landing pages.
7. Review AI search visibility reporting when it is available for the property.

## Bing Webmaster Tools

1. Verify the domain.
2. Submit the sitemap.
3. Review crawl, index and search performance reports.
4. Check canonical URLs and robots directives for consistency.

## Google Analytics 4

Do not hard-code a measurement ID. First select a consent-management approach appropriate for the site's visitors and configure consent before analytics storage or non-essential tracking runs. Then provide the GA4 Measurement ID through a Vercel environment variable and implement a consent-aware integration.

Suggested events: contact_link_click, project_repository_click, project_case_study_view, article_view, learning_path_click and course_outline_view.

Do not send personal information, email addresses, free-text form content or other sensitive data in analytics event parameters.

## Monthly reporting

Record organic clicks and impressions, branded versus non-branded query performance, landing pages gaining or losing visibility, indexed versus excluded canonical URLs, organic contact engagement, article and course performance, AI search visibility where reported, and Core Web Vitals field data.

Use a consistent date range and annotate major publishing or technical releases. Search visibility and AI citations cannot be guaranteed.


## Murshi.dev Google Tag Manager configuration

Website-side identifiers:
- GTM container: `GTM-WZH4DKDL`
- GA4 Measurement ID: `G-ES8BYPYVET`

The application uses Google Tag Manager as the single tag loader. Do not add a second hard-coded `gtag.js` installation or a separate GA4 plugin.

In the Google Tag Manager workspace:
1. Confirm that the container `GTM-WZH4DKDL` has one Google tag configured with destination `G-ES8BYPYVET`.
2. Set the Google tag to fire on All Pages.
3. Keep its consent requirement for `analytics_storage` enabled. The website sets analytics and advertising consent to denied by default, and only grants `analytics_storage` after the visitor selects “Accept analytics”.
4. Do not add advertising, remarketing or unrelated third-party tags to this container without reviewing their consent requirements and updating the cookie notice.
5. The site sends a manual `page_view` event for App Router pathname changes. Disable GA4 enhanced-measurement page views based on browser history to avoid duplicate virtual page views. Keep the Google tag's initial page view enabled.
6. Use GTM Preview / Tag Assistant and GA4 DebugView to verify that no tag fires before consent, the initial page is counted once, client-side route changes are counted once, and rejecting or revoking consent stops further analytics collection.

The repository cannot inspect or publish the remote GTM workspace. The GTM Google tag configuration above must be checked in the owner's Tag Manager account before analytics can be considered live.
