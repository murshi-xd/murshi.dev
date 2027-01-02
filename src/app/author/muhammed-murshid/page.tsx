import { permanentRedirect } from 'next/navigation';

/** The author page is now part of the About page; links to its old address still work. */
export default function AuthorRedirectPage() {
  permanentRedirect('/about');
}
