export function editorialTitle(sourceTitle: string, displayTitle?: string | null) {
  return typeof displayTitle === 'string' && displayTitle.trim()
    ? displayTitle.trim()
    : sourceTitle;
}

export function editorialSummary(sourceSummary: string, displaySummary?: string | null) {
  return typeof displaySummary === 'string' && displaySummary.trim()
    ? displaySummary.trim()
    : sourceSummary;
}
