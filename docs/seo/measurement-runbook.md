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
