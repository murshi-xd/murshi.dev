import { ImageResponse } from 'next/og';
import { loadPublicArticleBySlug } from '@/content/cms-readers';

type ImageProps = { params: Promise<{ slug: string }> };
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export const alt = 'Technical engineering article preview — Murshi.dev';

export default async function Image({ params }: ImageProps) {
  const { slug } = await params;
  const article = await loadPublicArticleBySlug(slug);
  const title = article?.title ?? 'Engineering notes';
  const category = article?.category ?? 'Murshi.dev';
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: '#10151f',
        color: '#f8fafc',
        fontFamily: 'Arial',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontSize: 26,
          color: '#93c5fd',
          fontWeight: 700,
        }}
      >
        murshi.dev <span style={{ color: '#64748b', fontSize: 20 }}>/ engineering notes</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div
          style={{
            color: '#60a5fa',
            fontSize: 22,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: 3,
          }}
        >
          {category}
        </div>
        <div style={{ fontSize: 54, lineHeight: 1.15, fontWeight: 700, maxWidth: 1000 }}>
          {title}
        </div>
        <div style={{ fontSize: 26, color: '#94a3b8' }}>Muhammed Murshid · Software Engineer</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: 20, color: '#64748b' }}>
        murshi.dev
      </div>
    </div>,
    { ...size },
  );
}
