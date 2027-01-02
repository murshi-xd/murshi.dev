'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, FileText, ListFilter, Search } from 'lucide-react';
import type { Course } from '@/content/courses';
import styles from './course.module.css';

type Phase = Course['phases'][number];
type Module = Phase['modules'][number];
type Chapter = Module['lessons'][number];
type SupportingItem = NonNullable<Course['supportingItems']>[number];
type ChapterFilter = 'all' | 'available' | 'planned';

/** Two digits, as the outline numbers its phases and modules. */
function twoDigits(value: number) {
  return String(value).padStart(2, '0');
}

function countChapters(phase: Phase) {
  return phase.modules.reduce((total, module) => total + module.lessons.length, 0);
}

function matchesText(value: string, query: string) {
  return !query || value.toLocaleLowerCase().includes(query);
}

function itemMatches(item: SupportingItem, query: string) {
  return matchesText(`${item.kind} ${item.title} ${item.text}`, query);
}

function formatSupportingItemKind(kind: SupportingItem['kind']) {
  const labels: Partial<Record<SupportingItem['kind'], string>> = {
    completion_criterion: 'Completion criteria',
    interview_question: 'Interview questions',
    checklist_item: 'Checklist items',
    tool_reference: 'Tools and technologies',
    specialisation: 'Specialisation tracks',
    reference: 'References',
    appendix: 'Appendices',
    exercise: 'Exercises',
    project: 'Projects',
    capstone: 'Capstone project',
    assessment: 'Assessments',
  };
  return (
    labels[kind] ?? kind.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function SupportingItemsDisclosure({ items, label }: { items: SupportingItem[]; label: string }) {
  if (items.length === 0) return null;

  return (
    <details className={styles.support}>
      <summary>
        <span className={styles.supportLabel}>
          <FileText size={16} aria-hidden="true" />
          <span>{label}</span>
        </span>
        <span className={styles.supportCount}>{items.length}</span>
      </summary>
      <ul role="list" className={styles.supportList}>
        {items.map((item, index) => (
          <li key={`${item.kind}-${item.sequenceOrder}-${index}`}>
            <p className={styles.supportKind}>{formatSupportingItemKind(item.kind)}</p>
            <p className={styles.supportTitle}>{item.title}</p>
            {item.text ? <p className={styles.supportText}>{item.text}</p> : null}
          </li>
        ))}
      </ul>
    </details>
  );
}

/** One chapter: a link once its lesson can be read, plain text until then. */
function ChapterRow({ chapter, courseSlug }: { chapter: Chapter; courseSlug: string }) {
  const available = chapter.status === 'published';

  return (
    <li className={styles.chapter} data-available={available}>
      {available ? (
        <Link href={`/courses/${courseSlug}/lessons/${chapter.slug}`}>
          {chapter.title} <ArrowRight size={15} aria-hidden="true" />
        </Link>
      ) : (
        <span>{chapter.title}</span>
      )}
      <span className="sr-only">
        {available ? 'Lesson available' : 'Lesson content not yet available'}
      </span>
      <SupportingItemsDisclosure
        items={chapter.supportingItems ?? []}
        label="Topic notes and practice"
      />
    </li>
  );
}

/** A module: a smaller stop on the branch that leaves its phase. */
function ModulePanel({
  module,
  moduleIndex,
  courseSlug,
  expanded,
  onToggle,
  disableToggle,
}: {
  module: Module;
  moduleIndex: number;
  courseSlug: string;
  expanded: boolean;
  onToggle: () => void;
  disableToggle: boolean;
}) {
  const availableCount = module.lessons.filter((chapter) => chapter.status === 'published').length;
  const chapterCount = module.lessons.length;

  return (
    <li className={styles.module} data-open={expanded}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        disabled={disableToggle}
        className={styles.moduleButton}
      >
        <span className={styles.number}>{twoDigits(module.sequenceOrder ?? moduleIndex + 1)}</span>
        <span>
          <span role="heading" aria-level={4} className={styles.moduleTitle}>
            {module.title}
          </span>
          <span className={styles.moduleMeta}>
            {chapterCount} {chapterCount === 1 ? 'chapter' : 'chapters'}
            {availableCount > 0 ? ` · ${availableCount} available` : ''}
          </span>
        </span>
        <ChevronDown size={18} className={styles.chevron} aria-hidden="true" />
      </button>

      {expanded ? (
        <div className={styles.moduleBody}>
          {module.summary ? <p className={styles.moduleSummary}>{module.summary}</p> : null}
          {chapterCount > 0 ? (
            <ol role="list" className={styles.chapters}>
              {module.lessons.map((chapter) => (
                <ChapterRow key={chapter.slug} chapter={chapter} courseSlug={courseSlug} />
              ))}
            </ol>
          ) : (
            <p className={styles.emptyNote}>
              Chapter outlines will be added as this module is developed.
            </p>
          )}
          <SupportingItemsDisclosure
            items={module.supportingItems ?? []}
            label="Module exercises and interview practice"
          />
        </div>
      ) : null}
    </li>
  );
}

/** A phase: one stop on the main line, which opens onto its modules. */
function PhaseContents({
  phase,
  phaseIndex,
  courseSlug,
  expanded,
  expandedModules,
  onTogglePhase,
  onToggleModule,
  autoExpand,
}: {
  phase: Phase;
  phaseIndex: number;
  courseSlug: string;
  expanded: boolean;
  expandedModules: string[];
  onTogglePhase: () => void;
  onToggleModule: (slug: string) => void;
  autoExpand: boolean;
}) {
  return (
    <li id={`phase-${phase.slug}`} className={styles.stop} data-open={expanded}>
      <button
        type="button"
        onClick={onTogglePhase}
        aria-expanded={expanded}
        disabled={autoExpand}
        className={styles.stopButton}
      >
        <span>
          <span className={styles.stopNumber}>
            {twoDigits(phase.sequenceOrder ?? phaseIndex + 1)}
          </span>
          <span role="heading" aria-level={3} className={styles.stopTitle}>
            {phase.title}
          </span>
          {phase.summary ? <span className={styles.stopSummary}>{phase.summary}</span> : null}
          {phase.modules.length > 0 ? (
            <span className={styles.stopMeta}>
              <span>
                {phase.modules.length} {phase.modules.length === 1 ? 'module' : 'modules'} ·{' '}
                {countChapters(phase)} chapters
              </span>
              {expanded ? null : (
                <span className={styles.peek} aria-hidden="true">
                  {phase.modules.map((module) => (
                    <i key={module.slug} />
                  ))}
                </span>
              )}
            </span>
          ) : null}
        </span>
        <ChevronDown size={20} className={styles.chevron} aria-hidden="true" />
      </button>

      {expanded ? (
        phase.modules.length > 0 ? (
          <ol role="list" className={styles.modules}>
            {phase.modules.map((module, moduleIndex) => (
              <ModulePanel
                key={module.slug}
                module={module}
                moduleIndex={moduleIndex}
                courseSlug={courseSlug}
                expanded={autoExpand || expandedModules.includes(module.slug)}
                onToggle={() => onToggleModule(module.slug)}
                disableToggle={autoExpand}
              />
            ))}
          </ol>
        ) : (
          <p className={styles.emptyNote}>
            Only the phase roadmap is mapped so far. Modules and chapters will be added as this
            course develops.
          </p>
        )
      ) : null}

      {expanded && (phase.supportingItems ?? []).length > 0 ? (
        <div className={styles.stopSupport}>
          <SupportingItemsDisclosure
            items={phase.supportingItems ?? []}
            label="Phase projects and practical work"
          />
        </div>
      ) : null}
    </li>
  );
}

export function CurriculumExplorer({ course }: { course: Course }) {
  const [query, setQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState<ChapterFilter>('all');
  const [expandedPhases, setExpandedPhases] = useState<string[]>(
    course.phases[0] ? [course.phases[0].slug] : [],
  );
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const autoExpand = Boolean(normalizedQuery) || chapterFilter !== 'all';

  const totalModules = course.phases.reduce((total, phase) => total + phase.modules.length, 0);
  const hasModuleOutline = totalModules > 0;

  const filteredPhases = useMemo(() => {
    return course.phases
      .map((phase) => {
        const phaseTextMatches =
          normalizedQuery.length > 0 &&
          matchesText(`${phase.title} ${phase.summary}`, normalizedQuery);
        const includeWholePhase = !normalizedQuery && chapterFilter === 'all';
        const modules = phase.modules
          .map((module) => {
            const moduleTextMatches =
              normalizedQuery.length > 0 &&
              matchesText(`${module.title} ${module.summary}`, normalizedQuery);
            const includeWholeModule = includeWholePhase || phaseTextMatches || moduleTextMatches;
            const lessons = module.lessons.filter((chapter) => {
              const statusMatches =
                chapterFilter === 'all' ||
                (chapterFilter === 'available' && chapter.status === 'published') ||
                (chapterFilter === 'planned' && chapter.status !== 'published');
              const chapterTextMatches =
                !normalizedQuery ||
                matchesText(`${chapter.title} ${chapter.summary}`, normalizedQuery) ||
                (chapter.supportingItems ?? []).some((item) => itemMatches(item, normalizedQuery));
              return statusMatches && (includeWholeModule || chapterTextMatches);
            });
            const supportingItems = (module.supportingItems ?? []).filter(
              (item) => includeWholeModule || itemMatches(item, normalizedQuery),
            );
            return {
              ...module,
              lessons,
              supportingItems,
              isIncluded: includeWholeModule || lessons.length > 0 || supportingItems.length > 0,
            };
          })
          .filter((module) => module.isIncluded);

        const supportingItems = (phase.supportingItems ?? []).filter(
          (item) => phaseTextMatches || !normalizedQuery || itemMatches(item, normalizedQuery),
        );
        return {
          ...phase,
          modules,
          supportingItems,
          isIncluded:
            phaseTextMatches ||
            includeWholePhase ||
            modules.length > 0 ||
            supportingItems.length > 0,
        };
      })
      .filter((phase) => phase.isIncluded);
  }, [chapterFilter, course.phases, normalizedQuery]);
  const allExpanded =
    expandedPhases.length === course.phases.length && expandedModules.length === totalModules;

  function togglePhase(slug: string) {
    setExpandedPhases((current) =>
      current.includes(slug) ? current.filter((value) => value !== slug) : [...current, slug],
    );
  }

  function toggleModule(slug: string) {
    setExpandedModules((current) =>
      current.includes(slug) ? current.filter((value) => value !== slug) : [...current, slug],
    );
  }

  function expandAll() {
    setExpandedPhases(course.phases.map((phase) => phase.slug));
    setExpandedModules(
      course.phases.flatMap((phase) => phase.modules.map((module) => module.slug)),
    );
  }

  function collapseAll() {
    setExpandedPhases([]);
    setExpandedModules([]);
  }

  const isOpen = (slug: string) => autoExpand || expandedPhases.includes(slug);
  const phaseNumber = (phase: Phase, index: number) => twoDigits(phase.sequenceOrder ?? index + 1);

  return (
    <div>
      <section className={styles.outlineHead}>
        <h2>Course curriculum</h2>
        <p>
          {hasModuleOutline
            ? 'Choose a phase, then expand a module to explore its chapters.'
            : 'The phase roadmap is available. Module and chapter outlines will be added as this programme develops.'}
        </p>
      </section>

      <div className={styles.layout}>
        <aside className={styles.rail}>
          <p className={styles.railLabel}>Jump to phase</p>
          <nav aria-label="Curriculum phase navigation" className={styles.railNav}>
            {filteredPhases.map((phase, index) => (
              <a key={phase.slug} href={`#phase-${phase.slug}`} data-open={isOpen(phase.slug)}>
                <span className={styles.number}>{phaseNumber(phase, index)}</span>
                <span>{phase.title}</span>
              </a>
            ))}
          </nav>
        </aside>

        <div>
          <div className={styles.tools}>
            <label htmlFor="curriculum-search" className="sr-only">
              Search the curriculum
            </label>
            <div className={styles.search}>
              <Search size={18} aria-hidden="true" />
              <input
                id="curriculum-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search the curriculum"
              />
            </div>
            <label className={styles.filter}>
              <ListFilter size={16} aria-hidden="true" />
              <span className="sr-only">Filter chapters</span>
              <select
                aria-label="Filter chapters"
                value={chapterFilter}
                onChange={(event) => setChapterFilter(event.target.value as ChapterFilter)}
              >
                <option value="all">All chapters</option>
                <option value="available">Available lessons</option>
                <option value="planned">Planned chapters</option>
              </select>
            </label>
            <div className={styles.toolButtons}>
              <button type="button" onClick={expandAll} disabled={autoExpand || allExpanded}>
                Expand all
              </button>
              <button
                type="button"
                onClick={collapseAll}
                disabled={
                  autoExpand || (expandedPhases.length === 0 && expandedModules.length === 0)
                }
              >
                Collapse all
              </button>
            </div>
          </div>

          {filteredPhases.length > 0 ? (
            <ol role="list" className={styles.route}>
              {filteredPhases.map((phase) => (
                <PhaseContents
                  key={phase.slug}
                  phase={phase}
                  phaseIndex={course.phases.findIndex((item) => item.slug === phase.slug)}
                  courseSlug={course.slug}
                  expanded={isOpen(phase.slug)}
                  expandedModules={expandedModules}
                  onTogglePhase={() => togglePhase(phase.slug)}
                  onToggleModule={toggleModule}
                  autoExpand={autoExpand}
                />
              ))}
            </ol>
          ) : (
            <div className={styles.noResults}>
              <Search size={22} aria-hidden="true" />
              <p className={styles.noResultsTitle}>No matching curriculum items</p>
              <p className={styles.noResultsText}>
                Try another search term or change the chapter filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setChapterFilter('all');
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
