# Security policy

## Reporting
Do not publish exploitable vulnerabilities in public issues. Report concerns privately to the repository maintainer.

## Current posture
This phase is a public content platform with an optional, consent-gated analytics integration. The application does not provide user accounts, payments, a database-backed authoring system or an AI integration.

The website sets analytics and advertising consent signals to denied by default and does not request its Google Tag Manager container until a visitor accepts optional analytics. The browser-visible container identifier is public configuration, not a credential. The GA4 Measurement ID belongs in the owner-managed Tag Manager workspace and must not be copied into application source, public pages or repository documentation.

A remote Tag Manager container is executable third-party configuration. Restrict access to trusted maintainers, review changes before publishing, keep the container limited to approved tags, and test consent behaviour against the actual published container. The application cannot audit or guarantee remote container contents. Consent controls are not a legal compliance certification.

Every response carries the security headers in `src/lib/security-headers.ts`, including a Content Security Policy that only allows this site and the Google hosts Tag Manager needs. Add a host there before loading anything new from another site, or browsers will block it. Inline scripts remain allowed because per-request nonces would disable static page caching, so the policy limits injected scripts but does not fully prevent them.

When server-side features are introduced, require server-side authorization, input validation, secure session handling, rate limiting where appropriate, safe secret management, dependency review and automated security testing. Exposed Supabase tables must use reviewed RLS policies. Service-role credentials must never be shipped to browsers.

Never commit credentials, tokens, private keys, production data or `.env` files. Use `.env.example` for names and descriptions only.
