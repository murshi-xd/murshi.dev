import { redirect } from 'next/navigation';

/** Temporary migration bridge. Phase 2 replaces this with the native homepage after parity checks. */
export const dynamic = 'force-dynamic';

export default function HomePage() {
  redirect('/portfolio/index.html');
}
