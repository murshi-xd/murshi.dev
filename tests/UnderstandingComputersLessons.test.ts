import { afterEach, describe, expect, it, vi } from 'vitest';
import { problems } from '@/components/learning/drawing-layout';
import { understandingComputersLessons } from '@/content/understanding-computers-lessons';

const titles = [
  'What is a computer?',
  'Hardware and software',
  'CPU, GPU, RAM and storage',
  'Bits, bytes and binary numbers',
  'Operating systems and applications',
  'Files, directories and file formats',
  'Local computers, servers and cloud computers',
  'How software is executed',
];

describe('Understanding computers lessons', () => {
  it('has the eight chapters of the module, in order', () => {
    expect(understandingComputersLessons.map((lesson) => lesson.title)).toEqual(titles);
    understandingComputersLessons.forEach((lesson, index) => {
      expect(lesson.slug.startsWith(`chapter-1-${index + 1}-`)).toBe(true);
      expect(lesson.courseSlug).toBe('ai-engineering');
      expect(lesson.moduleSlug).toBe('module-01-understanding-computers');
    });
  });

  it('gives every chapter one to three pictures and one check, and keeps it short', () => {
    const pictures = [
      'scene',
      'drawing',
      'bars',
      'process_flow',
      'infographic',
      'architecture',
      'interactive_diagram',
      'chart',
    ];
    for (const lesson of understandingComputersLessons) {
      const types = lesson.blocks.map((block) => block.type as string);
      const drawn = types.filter((type) => pictures.includes(type)).length;
      expect(drawn).toBeGreaterThanOrEqual(1);
      expect(drawn).toBeLessThanOrEqual(3);
      expect(types.filter((type) => type === 'knowledge_check')).toHaveLength(1);
      expect(lesson.blocks.length).toBeLessThanOrEqual(18);
    }
  });

  it('draws every picture as one fixed drawing whose text fits its cards', () => {
    const reflowing = [
      'process_flow',
      'infographic',
      'architecture',
      'interactive_diagram',
      'chart',
    ];
    for (const lesson of understandingComputersLessons) {
      for (const block of lesson.blocks) {
        expect(reflowing, `${lesson.slug} still has a ${block.type}`).not.toContain(block.type);
        if (block.type === 'drawing') expect(problems(block), lesson.slug).toEqual([]);
      }
    }
  });

  it('reports a table, number or tag that is too big for its card', () => {
    const card = { id: 'a', label: 'Stock', col: 1, row: 1 };
    const other = { id: 'b', label: 'Bill', col: 2, row: 1 };
    const drawing = (extra: object) =>
      ({
        type: 'drawing',
        title: 'Test',
        about: 'Test',
        nodes: [{ ...card, ...extra }, other],
        wires: [],
      }) as Parameters<typeof problems>[0];

    expect(problems(drawing({ value: '32', unit: 'bags in stock', tag: '2 sold' }))).toEqual([]);
    expect(problems(drawing({ value: '32000000', unit: 'bags in stock this week' }))).toEqual([
      '“32000000 bags in stock this week” is too long for “Stock”',
    ]);
    const rows = Array.from({ length: 5 }, (_, index) => ({ label: `Line ${index}`, value: '1' }));
    expect(problems(drawing({ rows }))).toEqual([
      '“Stock” holds more than fits: give it more rows with rowSpan',
    ]);
    expect(problems(drawing({ step: 1, icon: 'cpu' }))).toEqual([
      '“Stock” has both a step and an icon',
    ]);
  });

  it('says what each reference holds', () => {
    for (const lesson of understandingComputersLessons) {
      for (const source of lesson.sources) expect(source.note, source.url).toBeTruthy();
    }
  });

  it('keeps every diagram to a few large cards', () => {
    for (const lesson of understandingComputersLessons) {
      for (const block of lesson.blocks) {
        if (block.type === 'interactive_diagram') expect(block.nodes.length).toBeLessThanOrEqual(6);
        if (block.type === 'process_flow') expect(block.steps.length).toBeLessThanOrEqual(5);
      }
    }
  });
});

describe('Chapters kept on a developer machine', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('shows them on the development server', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const { getLocalLesson, getLocalLessons } = await import('@/content/local-lessons');
    expect(getLocalLessons()).toHaveLength(8);
    expect(getLocalLesson('ai-engineering', 'chapter-1-1-what-is-a-computer')?.title).toBe(
      'What is a computer?',
    );
    expect(getLocalLesson('another-course', 'chapter-1-1-what-is-a-computer')).toBeUndefined();
  });

  it('leaves them out of the live site', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const { getLocalLesson, getLocalLessons } = await import('@/content/local-lessons');
    expect(getLocalLessons()).toEqual([]);
    expect(getLocalLesson('ai-engineering', 'chapter-1-1-what-is-a-computer')).toBeUndefined();
  });
});
