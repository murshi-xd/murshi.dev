import { type ReactNode, useId } from 'react';
import { type Tone, tones } from '@/components/projects/cover-parts';
import './LessonVisuals.module.css';

/** Every fixed lesson picture is drawn at this size and scaled as a whole. */
export const PICTURE = { width: 960, height: 640 };

type Props = {
  title: string;
  /** What the picture shows, read out in place of the drawing. */
  about: string;
  caption?: string;
  tone?: Tone;
  children: ReactNode;
};

/**
 * The frame of a fixed lesson picture: its title, a soft wash of light, the drawing, and a line
 * under it. The drawing is one image, so a phone shows the same picture as a desktop, only
 * smaller, and nothing in it reflows.
 */
export function LessonPictureFrame({ title, about, caption, tone = 'blue', children }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { wash, accent } = tones[tone];
  const [light, mid, deep] = wash;
  const { width, height } = PICTURE;

  return (
    <figure className="lesson-scene" aria-labelledby={`lesson-picture-title-${id}`}>
      <figcaption className="lesson-visual-caption">
        <h3 id={`lesson-picture-title-${id}`}>{title}</h3>
      </figcaption>
      <div className="lesson-scene-frame">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={about} color={accent}>
          <defs>
            <linearGradient id={`${id}-wash`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={light} />
              <stop offset=".55" stopColor={mid} />
              <stop offset="1" stopColor={deep} />
            </linearGradient>
            <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="32" />
            </filter>
          </defs>
          <rect width={width} height={height} fill={`url(#${id}-wash)`} />
          <g filter={`url(#${id}-soft)`} transform={`rotate(-16 ${width / 2} ${height / 2})`}>
            <path
              d="M-240 60C120-20 420 70 1200-50V40C440 160 130 80-240 160Z"
              fill={mid}
              opacity=".7"
            />
            <path
              d="M-240 300C200 200 520 300 1200 160V240C540 390 220 300-240 390Z"
              fill="#fff"
              opacity=".7"
            />
            <path
              d="M-240 500C220 410 600 510 1200 370V480C620 620 240 530-240 630Z"
              fill={deep}
              opacity=".5"
            />
          </g>
          {children}
        </svg>
      </div>
      {caption ? <p className="lesson-scene-caption">{caption}</p> : null}
    </figure>
  );
}
