export type EditorialMetadata = Record<string, unknown>;

export function editorialTitle(sourceTitle: string, metadata: EditorialMetadata = {}) {
  const displayTitle = metadata.display_title;
  return typeof displayTitle === 'string' && displayTitle.trim()
    ? displayTitle
    : sourceTitle;
}

export function editorialSummary(sourceSummary: string, metadata: EditorialMetadata = {}) {
  const displaySummary = metadata.display_summary;
  return typeof displaySummary === 'string' && displaySummary.trim()
    ? displaySummary
    : sourceSummary;
}
