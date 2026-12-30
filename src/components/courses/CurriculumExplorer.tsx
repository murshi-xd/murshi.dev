'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDot,
  FileText,
  Layers3,
  ListFilter,
  Search,
} from 'lucide-react';
import type { Course } from '@/content/courses';

type Phase = Course['phases'][number];
type Module = Phase['modules'][number];
type Chapter = Module['lessons'][number];
type SupportingItem = NonNullable<Course['supportingItems']>[number];
type ChapterFilter = 'all' | 'available' | 'planned';

function countChapters(phase: Phase) {
  return phase.modules.reduce((total, module) => total + module.lessons.length, 0);
}

function countChaptersInModules(modules: Module[]) {
  return modules.reduce((total, module) => total + module.lessons.length, 0);
}

function matchesText(value: string, query: string) {
  return !query || value.toLocaleLowerCase().includes(query);
}

function itemMatches(item: SupportingItem, query: string) {
  return matchesText(`${item.kind} ${item.title} ${item.text}`, query);
}

function SupportingItemsDisclosure({
  items,
  label,
}: {
  items: SupportingItem[];
  label: string;
}) {
  if (items.length === 0) return null;

  return (
    <details className="mt-3 rounded-lg border border-white/[0.07] bg-white/[0.02]">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 py-2 text-xs font-medium text-slate-300 marker:hidden">
        <span className="flex min-w-0 items-center gap-2">
          <FileText size={14} className="shrink-0 text-blue-300" aria-hidden="true" />
          <span>{label}</span>
        </span>
        <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-400">
          {items.length}
        </span>
      </summary>
      <ul className="space-y-3 border-t border-white/[0.07] px-3 py-3">
        {items.map((item, index) => (
          <li key={`${item.kind}-${item.sequenceOrder}-${index}`} className="text-sm">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-300">
              {item.kind.replaceAll('_', ' ')}
            </p>
            <p className="mt-1 font-medium text-slate-200">{item.title}</p>
            {item.text ? (
              <p className="mt-1 whitespace-pre-wrap text-xs leading-6 text-slate-400">{item.text}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </details>
  );
}

function ChapterRow({
  chapter,
  courseSlug,
}: {
  chapter: Chapter;
  courseSlug: string;
}) {
  const available = chapter.status === 'published';

  return (
    <li className="flex items-start gap-3 py-2.5">
      {available ? (
        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
      ) : (
        <CircleDot size={15} className="mt-0.5 shrink-0 text-slate-600" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {available ? (
            <Link
              href={`/courses/${courseSlug}/lessons/${chapter.slug}`}
              className="text-sm font-medium text-blue-200 transition-colors hover:text-white"
            >
              {chapter.title}
            </Link>
          ) : (
            <span className="text-sm font-medium text-slate-300">{chapter.title}</span>
          )}
          <span
            className={
              available
                ? 'rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-2 py-0.5 text-[10px] font-medium text-emerald-200'
                : 'rounded-full border border-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-slate-500'
            }
          >
            {available ? 'Available' : 'Planned'}
          </span>
        </div>
        {chapter.summary ? (
          <p className="mt-1 text-xs leading-5 text-slate-500">{chapter.summary}</p>
        ) : null}
        <SupportingItemsDisclosure
          items={chapter.supportingItems ?? []}
          label="Topic notes and practice"
        />
      </div>
    </li>
  );
}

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
    <section className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#111b29]/75">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        disabled={disableToggle}
        className="flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035] focus-visible:outline-offset-[-3px]"
      >
        <span className="font-mono text-[11px] text-slate-500">
          {String(module.sequenceOrder ?? moduleIndex + 1).padStart(2, '0')}
        </span>
        <span className="min-w-0 flex-1">
          {module.sourceLabel ? (
            <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.13em] text-slate-500">
              {module.sourceLabel}
            </span>
          ) : null}
          <span role="heading" aria-level={4} className="block text-sm font-semibold leading-5 text-slate-100">
            {module.title}
          </span>
          <span className="mt-1 block text-[11px] text-slate-500">
            {chapterCount} {chapterCount === 1 ? 'chapter' : 'chapters'}
            {availableCount > 0 ? ` · ${availableCount} available` : ''}
          </span>
        </span>
        {expanded ? (
          <ChevronDown size={17} className="shrink-0 text-slate-400" aria-hidden="true" />
        ) : (
          <ChevronRight size={17} className="shrink-0 text-slate-500" aria-hidden="true" />
        )}
      </button>

      {expanded ? (
        <div className="border-t border-white/[0.07] px-4 pb-4">
          {module.summary ? (
            <p className="pt-3 text-xs leading-6 text-slate-400">{module.summary}</p>
          ) : null}
          {chapterCount > 0 ? (
            <ol className="divide-y divide-white/[0.055]">
              {module.lessons.map((chapter) => (
                <ChapterRow key={chapter.slug} chapter={chapter} courseSlug={courseSlug} />
              ))}
            </ol>
          ) : (
            <p className="py-4 text-xs text-slate-500">
              Chapter titles will appear here as this module outline is developed.
            </p>
          )}
          <SupportingItemsDisclosure
            items={module.supportingItems ?? []}
            label="Module exercises and interview practice"
          />
        </div>
      ) : null}
    </section>
  );
}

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
    <section className="overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-br from-[#192638] to-[#121c2a]">
      <button
        type="button"
        onClick={onTogglePhase}
        aria-expanded={expanded}
        disabled={autoExpand}
        className="flex min-h-[88px] w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.025] focus-visible:outline-offset-[-3px] disabled:cursor-default sm:gap-4 sm:px-5"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-blue-300/20 bg-blue-400/[0.08] font-mono text-xs font-semibold text-blue-200">
          {String(phase.sequenceOrder ?? phaseIndex + 1).padStart(2, '0')}
        </span>
        <span className="min-w-0 flex-1">
          {phase.sourceLabel ? (
            <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.16em] text-blue-300">
              {phase.sourceLabel}
            </span>
          ) : null}
          <span role="heading" aria-level={3} className="block font-heading text-base font-semibold leading-6 text-white sm:text-lg">
            {phase.title}
          </span>
          {phase.summary ? (
            <span className="mt-1.5 block max-w-3xl text-xs leading-6 text-slate-400">{phase.summary}</span>
          ) : null}
          <span className="mt-2 block text-[11px] text-slate-500">
            {phase.modules.length} {phase.modules.length === 1 ? 'module' : 'modules'} · {countChapters(phase)} chapters
          </span>
        </span>
        {expanded ? (
          <ChevronDown size={18} className="shrink-0 text-slate-400" aria-hidden="true" />
        ) : (
          <ChevronRight size={18} className="shrink-0 text-slate-500" aria-hidden="true" />
        )}
      </button>

      {expanded ? (
        phase.modules.length > 0 ? (
          <div className="space-y-2 border-t border-white/[0.07] p-3 sm:p-4">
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
          </div>
        ) : (
          <div className="border-t border-white/[0.07] px-4 py-4 text-xs leading-6 text-slate-400 sm:px-5">
            The phase outline is in place. Its module and chapter structure will be developed progressively.
          </div>
        )
      ) : null}

      {expanded ? (
        <div className="px-4 pb-4 sm:px-5">
          <SupportingItemsDisclosure
            items={phase.supportingItems ?? []}
            label="Phase projects and practical work"
          />
        </div>
      ) : null}
    </section>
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
  const totalChapters = course.phases.reduce((total, phase) => total + countChapters(phase), 0);
  const publishedChapters = course.phases.reduce(
    (total, phase) =>
      total + phase.modules.reduce(
        (moduleTotal, module) =>
          moduleTotal + module.lessons.filter((chapter) => chapter.status === 'published').length,
        0,
      ),
    0,
  );
  const plannedChapters = totalChapters - publishedChapters;

  const filteredPhases = useMemo(() => {
    return course.phases
      .map((phase) => {
        const phaseTextMatches = normalizedQuery.length > 0 && matchesText(
          `${phase.title} ${phase.summary} ${phase.sourceLabel ?? ''}`,
          normalizedQuery,
        );
        const includeWholePhase = !normalizedQuery && chapterFilter === 'all';
        const modules = phase.modules
          .map((module) => {
            const moduleTextMatches = normalizedQuery.length > 0 && matchesText(
              `${module.title} ${module.summary} ${module.sourceLabel ?? ''}`,
              normalizedQuery,
            );
            const includeWholeModule = includeWholePhase || phaseTextMatches || moduleTextMatches;
            const lessons = module.lessons.filter((chapter) => {
              const statusMatches =
                chapterFilter === 'all' ||
                (chapterFilter === 'available' && chapter.status === 'published') ||
                (chapterFilter === 'planned' && chapter.status !== 'published');
              const chapterTextMatches = !normalizedQuery || matchesText(
                `${chapter.title} ${chapter.summary}`,
                normalizedQuery,
              ) || (chapter.supportingItems ?? []).some((item) => itemMatches(item, normalizedQuery));
              return statusMatches && (includeWholeModule || chapterTextMatches);
            });
            const supportingItems = (module.supportingItems ?? []).filter((item) =>
              includeWholeModule || itemMatches(item, normalizedQuery),
            );
            return {
              ...module,
              lessons,
              supportingItems,
              isIncluded: includeWholeModule || lessons.length > 0 || supportingItems.length > 0,
            };
          })
          .filter((module) => module.isIncluded);

        const supportingItems = (phase.supportingItems ?? []).filter((item) =>
          phaseTextMatches || !normalizedQuery || itemMatches(item, normalizedQuery),
        );
        return {
          ...phase,
          modules,
          supportingItems,
          isIncluded: phaseTextMatches || includeWholePhase || modules.length > 0 || supportingItems.length > 0,
        };
      })
      .filter((phase) => phase.isIncluded);
  }, [chapterFilter, course.phases, normalizedQuery]);
  const visibleModules = filteredPhases.reduce((total, phase) => total + phase.modules.length, 0);
  const visibleChapters = countChaptersInModules(filteredPhases.flatMap((phase) => phase.modules));
  const allExpanded = expandedPhases.length === course.phases.length &&
    expandedModules.length === totalModules;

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
    setExpandedModules(course.phases.flatMap((phase) => phase.modules.map((module) => module.slug)));
  }

  function collapseAll() {
    setExpandedPhases([]);
    setExpandedModules([]);
  }

  const groupedResources = (course.supportingItems ?? []).reduce<Record<string, SupportingItem[]>>(
    (groups, item) => {
      (groups[item.kind] ??= []).push(item);
      return groups;
    },
    {},
  );
  const resourceGroups = Object.entries(groupedResources)
    .map(([kind, items]) => [
      kind,
      items.filter((item) => itemMatches(item, normalizedQuery)),
    ] as const)
    .filter(([, items]) => items.length > 0);
  const visibleResourceCount = resourceGroups.reduce((total, [, items]) => total + items.length, 0);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-blue-300/15 bg-gradient-to-br from-[#172b43] via-[#152235] to-[#121b29] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.16)] sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-blue-300/20 bg-blue-300/[0.07] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200">
            Curriculum map
          </span>
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-medium text-slate-400">
            {course.level}
          </span>
        </div>
        <div className="mt-4 max-w-3xl">
          <h2 className="font-heading text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Explore the curriculum
          </h2>
          <p className="mt-2 text-sm leading-7 text-slate-300">
            {totalModules > 0
              ? 'The complete phase, module and chapter outline is available below. Lesson materials are developed progressively and become accessible after review.'
              : 'The phase roadmap is available below. Module and chapter outlines will be developed progressively as this programme takes shape.'}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: 'Phases', value: course.phases.length, icon: BookOpen },
            { label: 'Modules', value: totalModules, icon: Layers3 },
            { label: 'Chapters', value: totalChapters, icon: FileText },
            { label: 'Available', value: publishedChapters, icon: CheckCircle2 },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="rounded-xl border border-white/[0.08] bg-black/10 p-3">
                <div className="flex items-center gap-2 text-slate-400">
                  <Icon size={13} aria-hidden="true" />
                  <span className="text-[10px] font-medium uppercase tracking-[0.12em]">{stat.label}</span>
                </div>
                <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-white">
                  {stat.value.toLocaleString('en-GB')}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
          <span>{plannedChapters.toLocaleString('en-GB')} planned chapters</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>{publishedChapters.toLocaleString('en-GB')} published lesson{publishedChapters === 1 ? '' : 's'}</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>
            {totalModules > 0 ? 'Original programme structure preserved' : 'New programme roadmap · outline in development'}
          </span>
        </div>
      </section>

      <nav aria-label="Curriculum phases" className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {filteredPhases.map((phase, index) => (
          <a
            key={phase.slug}
            href={`#phase-${phase.slug}`}
            className="flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-white/[0.1] bg-[#131d2b] px-3 text-[11px] text-slate-300 transition hover:border-blue-300/30 hover:text-white"
          >
            <span className="font-mono text-[10px] text-blue-300">
              {String(phase.sequenceOrder ?? index + 1).padStart(2, '0')}
            </span>
            <span className="max-w-[180px] truncate">{phase.title}</span>
          </a>
        ))}
      </nav>

      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <aside className="hidden lg:sticky lg:top-28 lg:block">
          <div className="rounded-xl border border-white/[0.09] bg-[#131d2b]/90 p-3">
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
              Jump to phase
            </p>
            <nav aria-label="Curriculum phase navigation" className="max-h-[65vh] space-y-1 overflow-y-auto">
              {filteredPhases.map((phase, index) => (
                <a
                  key={phase.slug}
                  href={`#phase-${phase.slug}`}
                  className="flex items-start gap-2 rounded-lg px-2 py-2 text-xs text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-white"
                >
                  <span className="mt-0.5 font-mono text-[10px] text-blue-300">
                    {String(phase.sequenceOrder ?? index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 leading-5">{phase.title}</span>
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          <div className="rounded-xl border border-white/[0.09] bg-[#131d2b]/90 p-3 sm:p-4">
            <label htmlFor="curriculum-search" className="sr-only">Search the curriculum</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                <input
                  id="curriculum-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search phases, modules, chapters and exercises"
                  className="min-h-11 w-full rounded-lg border border-white/[0.1] bg-[#0e1723] pl-10 pr-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-blue-300/50 focus:ring-2 focus:ring-blue-300/10"
                />
              </div>
              <label className="flex min-h-11 items-center gap-2 rounded-lg border border-white/[0.1] bg-[#0e1723] px-3 text-xs text-slate-400">
                <ListFilter size={14} aria-hidden="true" />
                <span className="sr-only">Filter chapters</span>
                <select
                  aria-label="Filter chapters"
                  value={chapterFilter}
                  onChange={(event) => setChapterFilter(event.target.value as ChapterFilter)}
                  className="min-w-0 flex-1 bg-transparent text-xs text-slate-200 outline-none"
                >
                  <option value="all">All chapters</option>
                  <option value="available">Available lessons</option>
                  <option value="planned">Planned chapters</option>
                </select>
              </label>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-slate-500" aria-live="polite">
                Showing {filteredPhases.length} phases · {visibleModules} modules · {visibleChapters} chapters
                {normalizedQuery && visibleResourceCount > 0 ? ` · ${visibleResourceCount} programme items` : ''}
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={expandAll}
                  disabled={autoExpand || allExpanded}
                  className="text-[11px] font-medium text-blue-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Expand all
                </button>
                <button
                  type="button"
                  onClick={collapseAll}
                  disabled={autoExpand || (expandedPhases.length === 0 && expandedModules.length === 0)}
                  className="text-[11px] font-medium text-slate-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Collapse all
                </button>
              </div>
            </div>
            {autoExpand ? (
              <p className="mt-2 text-[10px] text-slate-500">
                Filtered results are expanded automatically. Clear the filters to manage the outline manually.
              </p>
            ) : null}
          </div>

          {filteredPhases.length > 0 ? (
            <div className="space-y-3">
              {filteredPhases.map((phase) => {
                const phaseOpen = autoExpand || expandedPhases.includes(phase.slug);
                return (
                  <div key={phase.slug} id={`phase-${phase.slug}`} className="scroll-mt-28">
                    <PhaseContents
                      phase={phase}
                      phaseIndex={course.phases.findIndex((item) => item.slug === phase.slug)}
                      courseSlug={course.slug}
                      expanded={phaseOpen}
                      expandedModules={expandedModules}
                      onTogglePhase={() => togglePhase(phase.slug)}
                      onToggleModule={toggleModule}
                      autoExpand={Boolean(normalizedQuery)}
                    />
                  </div>
                );
              })}
            </div>
          ) : !(normalizedQuery && visibleResourceCount > 0) ? (
            <div className="rounded-xl border border-dashed border-white/[0.14] px-5 py-12 text-center">
              <Search size={20} className="mx-auto text-slate-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-200">No matching curriculum items</p>
              <p className="mt-1 text-xs text-slate-500">Try another search term or change the chapter filter.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setChapterFilter('all');
                }}
                className="mt-4 text-xs font-semibold text-blue-300 hover:text-white"
              >
                Clear filters
              </button>
            </div>
          ) : null}

          {resourceGroups.length > 0 ? (
            <section className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#131d2b]/90">
              <div className="border-b border-white/[0.07] px-4 py-4 sm:px-5">
                <h3 className="text-sm font-semibold text-slate-100">
                  Programme resources and completion framework
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Source appendices, capstones, references and readiness material are preserved here.
                </p>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {resourceGroups.map(([kind, items]) => (
                  <details key={kind} open={Boolean(normalizedQuery)} className="group px-4 sm:px-5">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-xs font-medium text-slate-300 marker:hidden">
                      <span className="capitalize">{kind.replaceAll('_', ' ')}</span>
                      <span className="flex items-center gap-2 text-[10px] text-slate-500">
                        {items.length} items
                        <ChevronDown size={14} className="transition-transform group-open:rotate-180" aria-hidden="true" />
                      </span>
                    </summary>
                    <ul className="space-y-3 pb-4">
                      {items.map((item, index) => (
                        <li key={`${item.kind}-${item.sequenceOrder}-${index}`} className="rounded-lg bg-white/[0.025] p-3">
                          <p className="text-sm font-medium text-slate-200">{item.title}</p>
                          {item.text ? (
                            <p className="mt-1 whitespace-pre-wrap text-xs leading-6 text-slate-400">{item.text}</p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 pb-2 text-[10px] text-slate-600">
        <BookOpen size={12} aria-hidden="true" />
        The curriculum outline remains separate from lesson publication.
      </div>
    </div>
  );
}
