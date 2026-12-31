import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

/**
 * The Cloudflare Worker is a staging-only preview environment.
 * R2 persists the Next.js incremental/fetch cache between Worker isolates.
 * The memory queue is intentionally limited to this low-traffic preview;
 * production should use a Durable Object-backed queue if moved to Cloudflare.
 */
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  queue: memoryQueue,
});
