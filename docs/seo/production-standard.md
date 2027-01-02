# SEO, AEO and production search operating standard

This is an engineering and editorial checklist, not a promise of rankings or AI citations.

## Technical SEO foundation

- Every indexable route has a unique title, description and absolute canonical URL.
- Open Graph and Twitter cards use a 1200 × 630 image.
- Sitemap entries include only canonical, public, indexable pages.
- Draft courses and lessons remain excluded from the sitemap and carry noindex.
- Sitemap lastmod values come from explicit content update dates. Never generate a new timestamp for unchanged content.
- JSON-LD is generated from the same validated content used to render the page.
- Structured data matches visible content and contains no invented reviews, ratings, dates, credentials or outcomes.
- Redirects are intentional, tested and point to the final canonical destination.

## Editorial and AEO requirements

Every article must include a specific title and description, a direct answer near the beginning, a clear author and publication/update dates, logical headings, original explanations and examples, limitations, primary references and relevant internal links.

Do not create pages solely to target keyword variations. Do not publish thin pages, fabricated experience, unsupported performance claims or unreviewed generated text.

## Case-study evidence standard

A case study should describe the actual problem, the author's contribution, architecture, implementation choices, available evidence, limitations and lessons. Link to public source evidence where possible. Do not publish employer-confidential information, patient data, credentials, private architecture or security-sensitive details without approval.

## Learning publication gates

A course is indexable only when it is marked published and every lesson exposed by that course is published. Draft lessons remain noindex and out of the sitemap. A published lesson needs a complete explanation, practical example or exercise, learning outcomes and references.

## Performance and accessibility

Measure Core Web Vitals using real-user field data where available. Use Lighthouse as a regression signal, not a substitute for field data. Test keyboard navigation, screen-reader order, focus, zoom/reflow, contrast, reduced motion, mobile and desktop layouts.

Good Core Web Vitals thresholds at the 75th percentile: LCP ≤ 2.5 seconds, INP ≤ 200 milliseconds, CLS ≤ 0.1.

## Search measurement setup

Owner actions:
1. Verify the Domain property for murshi.dev in Google Search Console using DNS.
2. Submit https://murshi.dev/sitemap.xml.
3. Inspect the homepage, /learn, /blog, /projects and published article URLs.
4. Review indexing, selected canonical URLs and crawl anomalies.
5. Verify murshi.dev in Bing Webmaster Tools and submit the sitemap.
6. Activate GA4 only after the Tag Manager container, tag configuration and consent behaviour have been reviewed and verified.
7. Record a branded and non-branded query baseline before judging progress.

Search Console, Bing Webmaster Tools and analytics require owner account access and verification. The GTM browser identifier is public runtime configuration, not a credential. No GA4 Measurement ID, account credentials, API secrets or private tokens are stored in the application or repository documentation.

## Release checklist

Typecheck, lint, unit tests and production build pass. SEO/content regression tests pass. Lighthouse CI is reviewed. Preview routes and metadata are checked. Draft routes remain noindex. The sitemap contains published content only. Manual mobile, keyboard and screen-reader checks are recorded. The owner approves merge to main before production release.

## Analytics consent and release gate

Google Tag Manager is not requested until a visitor accepts optional analytics. Consent defaults to denied. The preference is stored locally and can be changed on the cookie notice, linked from the footer. Advertising consent remains denied by default. A container already loaded on the current page cannot be reliably unloaded when consent is withdrawn; the application updates the consent signal to denied and suppresses its own subsequent manual page views. This depends on every published tag respecting the consent configuration.

Do not activate analytics for public visitors until the owner has reviewed the remote GTM workspace, tested the actual published tags and updated the cookie notice to match their behaviour. Consent implementation is not a legal compliance certification.
