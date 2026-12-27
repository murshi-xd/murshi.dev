# Security policy

## Reporting
Do not publish exploitable vulnerabilities in public issues. Report concerns privately to the repository maintainer.

## Current posture
This phase is a public static-content migration foundation. No user accounts, personal-data processing, payments, database or AI integration is enabled.

When server-side features are introduced, require server-side authorization, input validation, secure session handling, rate limiting where appropriate, safe secret management, dependency review and automated security testing. Exposed Supabase tables must use reviewed RLS policies. Service-role credentials must never be shipped to browsers.

Never commit credentials, tokens, private keys, production data or `.env` files. Use `.env.example` for names and descriptions only.
