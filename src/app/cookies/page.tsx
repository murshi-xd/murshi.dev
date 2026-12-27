import { createPageMetadata } from '@/lib/metadata';
import { GOOGLE_ANALYTICS_MEASUREMENT_ID } from '@/lib/analytics';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/shared/PageHero';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';

export const metadata = createPageMetadata({
  title: 'Cookie and Analytics Notice',
  description: 'How Murshi.dev uses optional Google Analytics and how to change your cookie and analytics preferences.',
  path: '/cookies',
});

export default function CookiesPage() {
  return (
    <PageLayout>
      <PageHero
        eyebrow="Privacy · Cookies"
        title="Cookie and analytics notice."
        description="How optional analytics works on Murshi.dev and how you can control it."
      />
      <section className="portfolio-section">
        <Container className="grid max-w-4xl gap-5">
          <Card className="border-white/10 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">Your choice comes first</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Optional analytics is disabled by default. Google Tag Manager is loaded only after
              you choose “Accept analytics”. Choosing “Reject analytics” keeps the Google tags
              disabled. You can change or withdraw your choice at any time using the Cookie
              settings control in the footer.
            </p>
            <div className="mt-6">
              <CookieSettingsButton />
            </div>
          </Card>

          <Card className="border-white/10 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">What analytics is used for</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Murshi.dev uses Google Tag Manager to load the Google Analytics 4 property associated
              with Measurement ID <code>{GOOGLE_ANALYTICS_MEASUREMENT_ID}</code>. The intended
              purpose is to understand aggregate website usage, such as which pages are visited,
              how visitors arrive at the site and broad browser or device information, so that the
              site&apos;s content and usability can be improved.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              The site does not intentionally configure Google advertising, remarketing or
              personalised-advertising features. Advertising consent signals remain denied in the
              website integration. The owner must ensure the remote Tag Manager container contains
              only the reviewed analytics tag and no unrelated marketing tags.
            </p>
          </Card>

          <Card className="border-white/10 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">What information may be processed</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              When analytics is enabled, Google Analytics may process page views, page addresses,
              referring pages, interaction events, approximate location, browser and device
              information, and identifiers used by its measurement technology. Do not submit
              sensitive personal information through URLs or analytics event parameters.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Google&apos;s processing is also subject to Google&apos;s own service terms and privacy
              information. The analytics data-retention period and data-sharing options must be
              reviewed and configured in the Google Analytics property by the site owner.
            </p>
          </Card>

          <Card className="border-white/10 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">Your controls and contact</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              You can accept or reject optional analytics using the banner, or reopen your
              preferences using Cookie settings in the footer. The choice is stored in this
              browser so it can be remembered on later visits. Clearing local site storage also
              clears that saved choice.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              For questions about this notice or a privacy request, contact Muhammed Murshid at
              <a className="ml-1 text-blue-300 hover:text-white" href="mailto:muhammedmurshidpp0@gmail.com">muhammedmurshidpp0@gmail.com</a>.
            </p>
            <p className="mt-4 text-xs leading-6 text-slate-500">
              This page explains the site&apos;s optional analytics technology. It is not a complete
              privacy notice for every form of personal-data processing on the website.
            </p>
          </Card>
        </Container>
      </section>
    </PageLayout>
  );
}
