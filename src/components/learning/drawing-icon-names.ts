/**
 * The icons a lesson drawing may use, by the plain name written in lesson content. A short fixed
 * list keeps pictures consistent. The drawings themselves are matched in drawing-icons.ts; this
 * file holds only the names, so lesson content can be checked without loading any icon.
 */
export const drawingIconNames = [
  'app',
  'chat',
  'chip',
  'cloud',
  'code',
  'cpu',
  'database',
  'file',
  'folder',
  'globe',
  'image',
  'keyboard',
  'laptop',
  'layers',
  'lock',
  'memory',
  'person',
  'phone',
  'power',
  'screen',
  'server',
  'settings',
  'storage',
  'table',
  'terminal',
] as const;

export type DrawingIcon = (typeof drawingIconNames)[number];
