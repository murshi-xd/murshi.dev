import type { Project } from '@/content/projects';
import { type CoverPicture, type Tone, tones } from './cover-parts';
import { agentPlatform } from './covers/AgentPlatform';
import { autoMl } from './covers/AutoMl';
import { cloudReleases } from './covers/CloudReleases';
import { fitTalk } from './covers/FitTalk';
import { hotelBookings } from './covers/HotelBookings';
import { knowledgeSearch } from './covers/KnowledgeSearch';
import { mercantile } from './covers/Mercantile';
import { neuralNetworks } from './covers/NeuralNetworks';
import { pearlAndOud } from './covers/PearlAndOud';
import { retrievalResearch } from './covers/RetrievalResearch';
import { sahaCare } from './covers/SahaCare';
import { sculptPilates } from './covers/SculptPilates';
import { speechToText } from './covers/SpeechToText';
import { Technologies } from './covers/Technologies';
import { transferLearning } from './covers/TransferLearning';
import { tripDuration } from './covers/TripDuration';
import styles from './projects.module.css';

/**
 * A drawn picture for each project: what goes in, what it passes through and what comes out,
 * on a soft wash of flowing light.
 * The pictures show structure only. They carry no results: those belong in the study, with how they were measured.
 */
const pictures: Record<string, CoverPicture> = {
  'saha-care': sahaCare,
  'ai-agent-platform': agentPlatform,
  'speech-to-text-evaluation': speechToText,
  'multilingual-knowledge-search': knowledgeSearch,
  'cloud-releases-as-code': cloudReleases,
  mercantile,
  'sculpt-pilates-club': sculptPilates,
  'pearl-and-oud': pearlAndOud,
  'hotel-booking-cancellations': hotelBookings,
  'energy-efficient-neural-networks': neuralNetworks,
  'geometry-aware-retrieval': retrievalResearch,
  'trip-duration-prediction': tripDuration,
  'automl-studio': autoMl,
  fittalk: fitTalk,
  'image-classification-transfer-learning': transferLearning,
};

/** The colours a project is shown in, blue when it has no picture of its own. */
export function projectTone(slug: string): Tone {
  return pictures[slug]?.tone ?? 'blue';
}

export function ProjectCover({ project }: { project: Pick<Project, 'slug' | 'tags'> }) {
  const known = pictures[project.slug];
  const { wash, accent } = tones[projectTone(project.slug)];
  const [light, mid, deep] = wash;
  const id = `cover-${project.slug}`;

  return (
    <div className={styles.cover} style={{ '--glow': deep } as React.CSSProperties}>
      <svg
        viewBox="0 0 960 540"
        role="img"
        aria-label={`Diagram: ${known?.about ?? project.tags.join(', ')}`}
        color={accent}
      >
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
        <rect width="960" height="540" fill={`url(#${id}-wash)`} />
        {/* Soft bands of light and colour that sweep across, like folds in silk. */}
        <g filter={`url(#${id}-soft)`} transform="rotate(-16 480 270)">
          <path d="M-240 40C120-40 420 50 1200-70V10C440 130 130 50-240 130Z" fill={mid} opacity=".7" />
          <path
            d="M-240 250C200 150 520 250 1200 110V180C540 330 220 240-240 330Z"
            fill="#fff"
            opacity=".7"
          />
          <path
            d="M-240 420C220 330 600 430 1200 290V400C620 540 240 450-240 550Z"
            fill={deep}
            opacity=".5"
          />
          <path
            d="M-240 560C260 500 640 570 1200 480V520C640 620 260 550-240 610Z"
            fill="#fff"
            opacity=".5"
          />
        </g>
        {known ? <known.Picture /> : <Technologies tags={project.tags} />}
      </svg>
    </div>
  );
}
