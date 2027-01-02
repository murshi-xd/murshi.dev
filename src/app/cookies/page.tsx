import { createPageMetadata } from '@/lib/metadata';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';
import styles from '@/components/analytics/cookies.module.css';
import { PageLayout } from '@/components/layout/PageLayout';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import { contactEmail } from '@/content/contact';

export const metadata = createPageMetadata({
  title: 'Cookie and Analytics Notice',
  description:
    'How Murshi.dev uses optional analytics and how to change your cookie and analytics preferences.',
  path: '/cookies',
});

export default function CookiesPage() {
  return (
    <PageLayout>
      <div className={page.page}>
        <div className={styles.cookiesIntro}>
          <div className={page.inner}>
            <SectionHead heading="h1" title="Cookie and analytics notice." motif={2}>
              How optional analytics works on Murshi.dev and how you can control it.
            </SectionHead>
          </div>
        </div>

        <div className={styles.notice}>
          <div className={page.inner}>
            <section className={styles.part} aria-labelledby="cookies-part-1">
              <div className={page.split}>
                <h2 id="cookies-part-1">Your choice comes first</h2>
                <div className={styles.partText}>
                  <p>
                    Optional analytics is off by default. The website does not request its Google
                    Tag Manager container until you choose “Accept analytics”. Choosing “Reject
                    analytics” prevents the container from being loaded on later visits. You can
                    change or withdraw your choice at any time using Cookie settings on this page.
                  </p>
                  <p>
                    If you withdraw consent after accepting during the current visit, the website
                    changes the analytics consent signal to denied and stops sending its manual
                    page-view events. A script already loaded in that page cannot be reliably
                    unloaded; tags in the container must therefore be configured to respect the
                    consent signal. The site owner must keep the container restricted to reviewed
                    analytics tags and test withdrawal.
                  </p>
                  <div className={styles.settings}>
                    <CookieSettingsButton className="brand-button brand-button--secondary" />
                  </div>
                </div>
              </div>
            </section>

            <section className={styles.part} aria-labelledby="cookies-part-2">
              <div className={page.split}>
                <h2 id="cookies-part-2">What analytics is used for</h2>
                <div className={styles.partText}>
                  <p>
                    Murshi.dev is configured to use Google Analytics 4 through Google Tag Manager to
                    understand broad website usage, such as pages visited, how visitors arrive at
                    the site, and general browser or device information. The purpose is to
                    understand which content is useful and improve the site&apos;s content and
                    usability. The measurement property is configured inside the owner-managed Tag
                    Manager workspace; its identifier is not needed on this public notice.
                  </p>
                  <p>
                    The website integration defaults advertising consent signals to denied and does
                    not intentionally enable advertising, remarketing or personalised-advertising
                    features. The actual tags that run after consent depend on the remote Tag
                    Manager container. Analytics must not be treated as production-enabled until
                    that container has been reviewed and verified to contain only the approved
                    analytics tags.
                  </p>
                </div>
              </div>
            </section>

            <section className={styles.part} aria-labelledby="cookies-part-3">
              <div className={page.split}>
                <h2 id="cookies-part-3">What information may be processed</h2>
                <div className={styles.partText}>
                  <p>
                    Depending on the approved analytics tag configuration and Google Analytics
                    settings, information may include page views, page addresses, referring pages,
                    interaction events, approximate location, browser and device information, and
                    online identifiers used by measurement technologies. Do not submit sensitive
                    personal information, email addresses or free-text form content through URLs or
                    analytics event parameters.
                  </p>
                  <p>
                    Google&apos;s processing is also subject to its service terms and privacy
                    information. The analytics data-retention period, data-sharing settings and
                    applicable contractual terms must be reviewed and configured by the site owner
                    in the Google Analytics account. The website does not claim to control
                    Google&apos;s independent processing.
                  </p>
                </div>
              </div>
            </section>

            <section className={styles.part} aria-labelledby="cookies-part-views">
              <div className={page.split}>
                <h2 id="cookies-part-views">Chapter view counts</h2>
                <div className={styles.partText}>
                  <p>
                    The site counts how often each chapter is read: a read is counted when a chapter
                    stays on screen for a short while and is scrolled. This is separate from Google
                    Analytics and works whichever choice you make above. It sets no cookie and
                    stores nothing in your browser.
                  </p>
                  <p>
                    To count a visitor once, your IP address and browser type are briefly processed
                    and turned into a code that changes every day. The address itself is not saved,
                    and the codes are deleted after the day ends. Only daily totals are kept.
                  </p>
                </div>
              </div>
            </section>

            <section className={styles.part} aria-labelledby="cookies-part-4">
              <div className={page.split}>
                <h2 id="cookies-part-4">Your controls and contact</h2>
                <div className={styles.partText}>
                  <p>
                    You can accept or reject optional analytics using the banner, or reopen your
                    preferences using Cookie settings on this page. Your choice is stored in this
                    browser so it can be remembered on later visits. Clearing local site storage
                    also clears that saved choice.
                  </p>
                  <p>
                    For questions about this notice or a privacy request, contact Muhammed Murshid
                    at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                  </p>
                  <p className={styles.smallPrint}>
                    This page explains the site&apos;s optional analytics technology. It is not a
                    complete privacy notice for every form of personal-data processing on the
                    website. This notice should be reviewed against the actual deployed Tag Manager
                    configuration before analytics is enabled for public visitors.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
