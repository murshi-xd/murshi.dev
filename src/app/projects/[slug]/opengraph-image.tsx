import { ImageResponse } from 'next/og';
import { tones } from '@/components/projects/cover-parts';
import { projectTone } from '@/components/projects/ProjectCover';
import { loadPublicProjectBySlug } from '@/content/cms-readers';
import { projectCardText } from '@/content/projects';

type ImageProps = { params: Promise<{ slug: string }> };
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Engineering project by Muhammed Murshid — Murshi.dev';

/** The preview shown when a project is shared: its card's words, in its picture's colours. */
export default async function Image({ params }: ImageProps) {
  const { slug } = await params;
  const project = await loadPublicProjectBySlug(slug);
  const { title, text } = project
    ? projectCardText(project)
    : { title: 'Engineering projects', text: 'Work by Muhammed Murshid.' };
  const [light, mid, deep] = tones[projectTone(slug)].wash;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        padding: 48,
        background: `linear-gradient(135deg, ${light} 0%, ${mid} 55%, ${deep} 100%)`,
        color: '#0E1838',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 56,
          borderRadius: 36,
          background: 'rgba(255, 255, 255, 0.9)',
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, color: '#4C5B86' }}>Case study</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', fontSize: 68, lineHeight: 1.1, letterSpacing: -2 }}>
            {title}
          </div>
          <div style={{ display: 'flex', fontSize: 30, lineHeight: 1.4, color: '#4C5B86' }}>
            {text}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28 }}>
          <span>Muhammed Murshid</span>
          <span style={{ color: '#4C5B86' }}>murshi.dev</span>
        </div>
      </div>
    </div>,
    { ...size },
  );
}
