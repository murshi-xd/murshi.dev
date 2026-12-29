'use client';

import dynamic from 'next/dynamic';
import type { LessonBlock } from '@/content/lessons';
import './LessonVisuals.module.css';

type VisualBlock = Extract<LessonBlock, {
  type:
    | 'diagram'
    | 'chart'
    | 'architecture'
    | 'interactive_diagram'
    | 'process_flow'
    | 'infographic'
    | 'worked_example'
    | 'knowledge_check'
    | 'practice';
}>;

const Architecture = dynamic(
  () => import('./ArchitectureInfographic').then((module) => module.ArchitectureInfographic),
  { loading: () => <p className="lesson-visual-state" role="status">Loading architecture…</p> },
);
const InteractiveArchitecture = dynamic(
  () => import('./InteractiveArchitecture').then((module) => module.InteractiveArchitecture),
  { ssr: false, loading: () => <p className="lesson-visual-state" role="status">Loading interactive diagram…</p> },
);
const ProcessFlow = dynamic(
  () => import('./ProcessFlow').then((module) => module.ProcessFlow),
  { ssr: false, loading: () => <p className="lesson-visual-state" role="status">Loading process walkthrough…</p> },
);
const Infographic = dynamic(
  () => import('./LessonInfographic').then((module) => module.LessonInfographic),
  { loading: () => <p className="lesson-visual-state" role="status">Loading infographic…</p> },
);
const Diagram = dynamic(
  () => import('./LessonDiagram').then((module) => module.LessonDiagram),
  { ssr: false, loading: () => <p className="lesson-visual-state" role="status">Loading diagram…</p> },
);
const Chart = dynamic(
  () => import('./LessonChart').then((module) => module.LessonChart),
  { ssr: false, loading: () => <p className="lesson-visual-state" role="status">Loading chart…</p> },
);
const WorkedExample = dynamic(
  () => import('./LessonWorkedExample').then((module) => module.LessonWorkedExample),
  { loading: () => <p className="lesson-visual-state" role="status">Loading worked example…</p> },
);
const KnowledgeCheck = dynamic(
  () => import('./LessonKnowledgeCheck').then((module) => module.LessonKnowledgeCheck),
  { ssr: false, loading: () => <p className="lesson-visual-state" role="status">Loading knowledge check…</p> },
);
const Practice = dynamic(
  () => import('./LessonPractice').then((module) => module.LessonPractice),
  { ssr: false, loading: () => <p className="lesson-visual-state" role="status">Loading practice…</p> },
);

export function LessonVisualBlock({ block }: { block: VisualBlock }) {
  switch (block.type) {
    case 'architecture':
      return <Architecture block={block}/>;
    case 'interactive_diagram':
      return <InteractiveArchitecture block={block}/>;
    case 'process_flow':
      return <ProcessFlow block={block}/>;
    case 'infographic':
      return <Infographic block={block}/>;
    case 'diagram':
      return <Diagram title={block.title} description={block.description} source={block.source}/>;
    case 'chart':
      return <Chart block={block}/>;
    case 'worked_example':
      return <WorkedExample block={block}/>;
    case 'knowledge_check':
      return <KnowledgeCheck block={block}/>;
    case 'practice':
      return <Practice block={block}/>;
  }
}
