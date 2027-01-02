import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'src');

function filesUnder(directory: string, ending: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(full, ending);
    return entry.name.endsWith(ending) ? [full] : [];
  });
}

/** Where an import such as `@/components/x.module.css` or `./x.module.css` lives on disk. */
function resolve(from: string, request: string): string {
  return request.startsWith('@/')
    ? path.join(source, request.slice(2))
    : path.resolve(path.dirname(from), request);
}

/** The class names a stylesheet defines, leaving out anything written as `:global(...)`. */
function classesIn(stylesheet: string): Set<string> {
  const css = readFileSync(stylesheet, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/:global\([^)]*\)/g, '');
  return new Set([...css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((match) => match[1]));
}

type Use = { file: string; stylesheet: string; name: string };

/** Every `styles.name` a component writes, with the stylesheet that `styles` was imported from. */
function classUses(): Use[] {
  return filesUnder(source, '.tsx').flatMap((file) => {
    const code = readFileSync(file, 'utf8');
    const imports = [...code.matchAll(/import (\w+) from '([^']+\.module\.css)';/g)];
    // The path of a stylesheet is not a use of it: `page.module.css` is not the class `module`.
    const body = code.replace(/'[^'\n]*\.module\.css'/g, "''");
    return imports.flatMap(([, local, request]) => {
      const stylesheet = resolve(file, request);
      return [...body.matchAll(new RegExp(`\\b${local}\\.([A-Za-z_]\\w*)`, 'g'))].map(
        ([, name]) => ({ file: path.relative(root, file), stylesheet, name }),
      );
    });
  });
}

describe('class names from stylesheets', () => {
  // A misspelt class is not an error anywhere else: the element simply loses its styling.
  it('are all defined in the stylesheet they are taken from', () => {
    const uses = classUses();
    const known = new Map<string, Set<string>>();
    const missing = uses
      .filter(({ stylesheet, name }) => {
        if (!known.has(stylesheet)) known.set(stylesheet, classesIn(stylesheet));
        return !known.get(stylesheet)?.has(name);
      })
      .map(({ file, stylesheet, name }) => `${file}: ${path.basename(stylesheet)} has no .${name}`);

    expect(missing).toEqual([]);
    // The check really read the components: the shared page language alone is used widely.
    expect(uses.length).toBeGreaterThan(200);
    expect(new Set(uses.map((use) => path.basename(use.stylesheet)))).toEqual(
      new Set([
        'page.module.css',
        'reading.module.css',
        'slide-panel.module.css',
        'home.module.css',
        'projects.module.css',
        'learn.module.css',
        'course.module.css',
        'lesson.module.css',
        'blog.module.css',
        'resources.module.css',
        'about.module.css',
        'cookies.module.css',
      ]),
    );
  });

  it('are all used, in the stylesheets these pages share', () => {
    const used = new Map<string, Set<string>>();
    for (const { stylesheet, name } of classUses()) {
      used.set(stylesheet, (used.get(stylesheet) ?? new Set()).add(name));
    }
    for (const name of ['shared/page.module.css', 'shared/reading.module.css']) {
      const stylesheet = path.join(source, 'components', name);
      const unused = [...classesIn(stylesheet)].filter((item) => !used.get(stylesheet)?.has(item));
      expect(unused, name).toEqual([]);
    }
  });
});
