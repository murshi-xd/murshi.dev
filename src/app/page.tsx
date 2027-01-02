import { PageLayout } from '@/components/layout/PageLayout';
import { serializeJsonLd, webPageStructuredData } from '@/lib/site';
import { About } from '@/components/home/About';
import { Closing } from '@/components/home/Closing';
import { HomeHero } from '@/components/home/HomeHero';
import { Impact } from '@/components/home/Impact';
import { LearningPaths } from '@/components/home/LearningPaths';
import { Projects } from '@/components/home/Projects';
import page from '@/components/shared/page.module.css';
import {
  loadPublicProjects,
  loadPublicProfile,
  loadPublicLearningPaths,
} from '@/content/cms-readers';

export default async function HomePage() {
  const [projects, profile, learningPaths] = await Promise.all([
    loadPublicProjects(),
    loadPublicProfile(),
    loadPublicLearningPaths(),
  ]);

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            webPageStructuredData({
              path: '/',
              name: 'Muhammed Murshid | Software Engineer · Applied AI',
              description:
                'Software engineer building intelligent systems for real-world workflows across applied AI, full-stack software and cloud systems.',
            }),
          ),
        }}
      />
      <div className={page.page}>
        <HomeHero />
        <About profile={profile} />
        <LearningPaths paths={learningPaths} />
        <Projects projects={projects.slice(0, 3)} />
        <Impact impact={profile.impact} />
        <Closing />
      </div>
    </PageLayout>
  );
}
