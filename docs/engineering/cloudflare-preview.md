# Cloudflare preview deployment

Murshi.dev keeps Vercel as its production deployment platform. This Cloudflare Worker is a separate preview target for the feature branch when Vercel preview deployments are unavailable.

## Scope and safeguards

- The Worker name is `murshi-dev-preview`; it does not replace the production site.
- The workflow only listens to pushes on `feat/parwaan-inspired-visual-refresh`.
- A deployment occurs only when the pushed commit message contains `[preview]`.
- Ordinary commits still run the existing CI and Lighthouse workflows but do not deploy to Cloudflare.
- No production aliases, custom domains, DNS records, or Vercel settings are changed.
- The preview uses the public Supabase publishable key and existing RLS-protected public readers. Never add a Supabase service-role key to this workflow.

## Required GitHub repository secrets

Open the repository settings for **murshi-xd/murshi.dev**, then **Secrets and variables → Actions → New repository secret**. Add:

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |
| `PREVIEW_NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL used by the preview |
| `PREVIEW_NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key used by the preview |

The Cloudflare token needs permission to deploy Workers scripts and manage R2 buckets for the account. Keep the token scoped to this account.

The two Supabase values are publishable/browser-safe values; they are passed to the preview Worker as runtime variables and are also present during build-time data loading. RLS must remain enabled and public read policies must expose only content intended for anonymous visitors.

## One-time Cloudflare setup

1. Enable the account's `workers.dev` subdomain in Cloudflare Workers & Pages.
2. Ensure R2 is enabled for the account. The workflow creates the `murshi-dev-preview-cache` bucket when it is missing.
3. Create a Cloudflare API token with Workers Scripts edit and R2 Storage edit permissions, then save it as the GitHub secret above.
4. Confirm that the account can deploy a Worker to `workers.dev`.

## Triggering a preview

When the repository secrets and Cloudflare account are ready, push a commit to this branch with `[preview]` in its subject, for example:

```text
preview: inspect the current course layout [preview]
```

The GitHub Actions run builds the application with OpenNext and deploys only the `murshi-dev-preview` Worker. Check **Actions → Cloudflare preview** for the deployment output and its `workers.dev` URL.

Do not add `[preview]` to ordinary commits. This keeps the number of deployments under explicit control.

## Local preview

The OpenNext adapter and Wrangler are kept out of the production dependency graph and the checked-in npm lockfile. Install them locally only when you need a Workers-runtime preview:

```bash
npm ci
npm install --no-save --no-package-lock --ignore-scripts @opennextjs/cloudflare@1.21.2 wrangler@4.177.0
cp .dev.vars.example .dev.vars
# Fill the two Supabase values in .dev.vars.
npm run cf:preview
```

The local preview runs through Wrangler/Workers rather than `next start`. The normal `npm run dev` workflow remains unchanged.

## Cache behaviour

The preview uses an R2-backed incremental cache so cached Next.js data can persist between Worker isolates. The Worker has a `WORKER_SELF_REFERENCE` service binding pointing to itself; the OpenNext memory queue uses it to trigger time-based ISR revalidation. The memory queue is appropriate only for this low-traffic staging target. Do not reuse this queue configuration for production; a production Cloudflare deployment should use a Durable Object-backed queue and a separately reviewed cache/tag-revalidation design.

The adapter supports App Router, Server Components, SSR, SSG and ISR on Next.js 16. Confirm the actual deployed build with the application's Supabase-backed course and lesson routes before treating the preview runtime as fully verified.
