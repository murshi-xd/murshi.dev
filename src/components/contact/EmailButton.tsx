import { ArrowUpRight, Mail } from 'lucide-react';
import { contactEmail } from '@/content/contact';

/** Opens a new message to Muhammed in the visitor's own email app. */
export function EmailButton() {
  return (
    <a href={`mailto:${contactEmail}`} className="brand-button brand-button--primary">
      <Mail size={16} aria-hidden="true" /> Email me <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}
