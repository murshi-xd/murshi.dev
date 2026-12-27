import { createPageMetadata } from '@/lib/metadata';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/shared/PageHero';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';

export const metadata = createPageMetadata({
  title: 'Cookie and Analytics Notice',
  description: 'How Murshi.dev uses optional analytics and how to change your cookie and analytics preferences.',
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
              Optional analytics is off by default. The website does not request its Google Tag
              Manager container until you choose “Accept analytics”. Choosing “Reject analytics”
              prevents the container from being loaded on later visits. You can change or withdraw
              your choice at any time using Cookie settings in the footer.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              If you withdraw consent after accepting during the current visit, the website changes
              the analytics consent signal to denied and stops sending its manual page-view events.
              A script already loaded in that page cannot be reliably unloaded; tags in the
              container must therefore be configured to respect the consent signal. The site owner
              must keep the container restricted to reviewed analytics tags and test withdrawal.
            </p>
            <div className="mt-6">
              <CookieSettingsButton />
            </div>
          </Card>

          <Card className="border-white/10 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">What analytics is used for</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Murshi.dev is configured to use Google Analytics 4 through Google Tag Manager to
              understand broad website usage, such as pages visited, how visitors arrive at the
              site, and general browser or device information. The purpose is to understand which
              content is useful and improve the site&apos;s content and usability. The measurement
              property is configured inside the owner-managed Tag Manager workspace; its identifier
              is not needed on this public notice.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              The website integration defaults advertising consent signals to denied and does not
              intentionally enable advertising, remarketing or personalised-advertising features.
              The actual tags that run after consent depend on the remote Tag Manager container.
              Analytics must not be treated as production-enabled until that container has been
              reviewed and verified to contain only the approved analytics tags.
            </p>
          </Card>

          <Card className="border-white/10 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">What information may be processed</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Depending on the approved analytics tag configuration and Google Analytics settings,
              information may include page views, page addresses, referring pages, interaction
              events, approximate location, browser and device information, and online identifiers
              used by measurement technologies. Do not submit sensitive personal information,
              email addresses or free-text form content through URLs or analytics event parameters.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Google&apos;s processing is also subject to its service terms and privacy information.
              The analytics data-retention period, data-sharing settings and applicable contractual
              terms must be reviewed and configured by the site owner in the Google Analytics
              account. The website does not claim to control Google&apos;s independent processing.
            </p>
          </Card>

          <Card className="border-white/10 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">Your controls and contact</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              You can accept or reject optional analytics using the banner, or reopen your
              preferences using Cookie settings in the footer. Your choice is stored in this
              browser so it can be remembered on later visits. Clearing local site storage also
              clears that saved choice.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              For questions about this notice or a privacy request, contact Muhammed Murshid at
              <a className="ml-1 text-blue-300 hover:text-white" href="mailto:muhammedmurshidpp0@gmail.com">muhammedmurshidpp0@gmail.com</a>.
            </p>
            <p className="mt-4 text-xs leading-6 text-slate-500">
              This page explains the site&apos;s optional analytics technology. It is not a complete
              privacy notice for every form of personal-data processing on the website. This notice
              should be reviewed against the actual deployed Tag Manager configuration before
              analytics is enabled for public visitors.
            </p>
          </Card>
        </Container>
      </section>
    </PageLayout>
  );
}
