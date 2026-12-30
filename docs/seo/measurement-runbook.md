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

## Google Analytics 4 through Google Tag Manager

The website uses Google Tag Manager as its single tag-loading mechanism. The GTM container identifier is public runtime configuration required by the browser; it is maintained once in application configuration and is not an authentication secret. Do not repeat it in public pages or documentation.

Configure the GA4 Measurement ID only inside the owner-managed GTM workspace. Do not hard-code it into the application, place it in an environment variable exposed to the browser, or publish it in repository documentation. Do not add a separate `gtag.js` snippet or analytics plugin.

Before activating analytics for public visitors:
1. Review the GTM workspace, container ownership, user access and version history.
2. Restrict the container to reviewed analytics tags only. Do not publish arbitrary Custom HTML, advertising, remarketing, heatmap, session-recording or unrelated third-party tags without a separate review.
3. Ensure tags require the appropriate consent and do not run while consent is denied.
4. Test the banner, accepted and rejected preferences, route page views, withdrawal and later reload with GTM Preview / Tag Assistant.
5. Use GA4 DebugView to confirm a single initial page view and one page view per client-side route change.
6. Review data retention, data-sharing settings and applicable Google contractual terms.
7. Update the public cookie notice to match the actual tags and information processed.

Suggested events: contact_link_click, project_repository_click, project_case_study_view, article_view, learning_path_click and course_outline_view. Do not send personal information, email addresses, sensitive information or free-text form content in analytics event parameters or URLs.

## Monthly reporting

Record organic clicks and impressions, branded versus non-branded query performance, landing pages gaining or losing visibility, indexed versus excluded canonical URLs, organic contact engagement, article and course performance, AI search visibility where reported, and Core Web Vitals field data.

Use a consistent date range and annotate major publishing or technical releases. Search visibility and AI citations cannot be guaranteed.
