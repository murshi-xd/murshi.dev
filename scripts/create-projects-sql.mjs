/**
 * Prints the SQL that brings the projects and profile in the database in line with
 * src/content/projects.ts and src/content/profile.ts. It changes nothing itself: read the SQL,
 * then run it in the SQL editor of the database you mean to change.
 *
 *   node scripts/create-projects-sql.mjs | pbcopy
 *
 * Running the SQL twice is safe. The projects in `removedProjects` are archived, which hides them
 * and keeps their record. Any other record that is not in the files is left alone.
 */
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';

/** Projects that used to be shown. */
const removedProjects = ['nyc-taxi-data-analysis', 'pizza-sales-analytics'];

const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;
const json = (value) => `${quote(JSON.stringify(value))}::jsonb`;

const rows = [
  ...projects.map(({ slug, title, summary, tags, ...content }, index) => ({
    type: 'project',
    slug,
    title,
    summary,
    tags,
    content,
    order: index,
  })),
  {
    type: 'profile',
    slug: 'muhammed-murshid',
    title: 'Muhammed Murshid',
    summary: null,
    tags: [],
    content: profile,
    order: 0,
  },
];

const values = rows.map((row) => {
  const tags = `array[${row.tags.map(quote).join(', ')}]::text[]`;
  const summary = row.summary === null ? 'null' : quote(row.summary);
  return `  (${quote(row.type)}, ${quote(row.slug)}, ${quote(row.title)}, ${summary}, ${summary}, 'published', ${json(row.content)}, ${tags}, ${row.order}, now())`;
});

// The profile's own title and summary, and every first publication date, stay as they are.
console.log(`begin;

insert into public.content_entries
  (content_type, slug, title, summary, description, status, content, tags, sort_order, published_at)
values
${values.join(',\n')}
on conflict (content_type, slug) where parent_id is null do update set
  title = case when excluded.content_type = 'project' then excluded.title else content_entries.title end,
  summary = coalesce(excluded.summary, content_entries.summary),
  description = coalesce(excluded.description, content_entries.description),
  content = excluded.content,
  tags = case when excluded.content_type = 'project' then excluded.tags else content_entries.tags end,
  sort_order = excluded.sort_order,
  updated_at = now();

update public.content_entries
set status = 'archived', updated_at = now()
where content_type = 'project' and parent_id is null and status <> 'archived'
  and slug in (${removedProjects.map(quote).join(', ')});

commit;`);
